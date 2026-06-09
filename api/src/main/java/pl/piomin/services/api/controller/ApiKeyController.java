package pl.piomin.services.api.controller;

import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import pl.piomin.services.api.dto.ApiKeyResponse;
import pl.piomin.services.api.dto.CreateApiKeyRequest;
import pl.piomin.services.api.dto.CreateApiKeyResponse;
import pl.piomin.services.api.dto.PageResponse;
import pl.piomin.services.api.entity.ApiKey;
import pl.piomin.services.api.entity.Tenant;
import pl.piomin.services.api.repository.ApiKeyRepository;
import pl.piomin.services.api.security.ApiKeyMinter;
import pl.piomin.services.api.tenancy.TenantContextHolder;

import java.util.NoSuchElementException;

@RestController
@RequestMapping("/api/v1/api-keys")
public class ApiKeyController {

    private static final int MAX_PAGE_SIZE = 100;

    private final ApiKeyRepository repository;
    private final ApiKeyMinter minter;

    public ApiKeyController(ApiKeyRepository repository, ApiKeyMinter minter) {
        this.repository = repository;
        this.minter = minter;
    }

    @PostMapping
    public ResponseEntity<CreateApiKeyResponse> create(
            @Valid @RequestBody CreateApiKeyRequest body,
            Authentication auth) {
        Tenant tenant = TenantContextHolder.getCurrentOrThrow();
        ApiKeyMinter.Result minted = minter.mint(tenant, auth.getName(), body.label());
        ApiKey saved = repository.save(minted.entity());
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(new CreateApiKeyResponse(
                saved.getId(),
                saved.getKeyId(),
                minted.plaintext(),
                saved.getLabel(),
                saved.getCreatedAt()));
    }

    @GetMapping
    public PageResponse<ApiKeyResponse> list(
            @PageableDefault(size = 20) Pageable pageable,
            Authentication auth) {
        Tenant tenant = TenantContextHolder.getCurrentOrThrow();
        Pageable capped = pageable.getPageSize() > MAX_PAGE_SIZE
            ? PageRequest.of(pageable.getPageNumber(), MAX_PAGE_SIZE, pageable.getSort())
            : pageable;
        Page<ApiKey> page = repository.findByTenantAndOwnerSubject(tenant, auth.getName(), capped);
        return PageResponse.from(page.map(ApiKeyController::toResponse));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id, Authentication auth) {
        Tenant tenant = TenantContextHolder.getCurrentOrThrow();
        ApiKey key = repository.findByIdAndTenantAndOwnerSubject(id, tenant, auth.getName())
            .filter(k -> k.getRevokedAt() == null)
            .orElseThrow(() -> new NoSuchElementException("API key not found"));
        key.revoke();
        repository.save(key);
    }

    private static ApiKeyResponse toResponse(ApiKey k) {
        return new ApiKeyResponse(k.getId(), k.getKeyId(), k.getLabel(),
            k.getCreatedAt(), k.getRevokedAt());
    }
}
