package pl.piomin.services.api.security;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import pl.piomin.services.api.entity.ApiKey;
import pl.piomin.services.api.entity.TenantStatus;
import pl.piomin.services.api.repository.ApiKeyRepository;
import pl.piomin.services.security.ApiKeyAuthenticator;
import pl.piomin.services.security.AuthenticatedApiKey;

import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.Base64;
import java.util.Optional;
import java.util.Set;

@Component
public class ApiKeyAuthenticatorImpl implements ApiKeyAuthenticator {

    private static final Logger log = LoggerFactory.getLogger(ApiKeyAuthenticatorImpl.class);
    private static final String PREFIX = "pak";

    private final ApiKeyRepository repository;

    public ApiKeyAuthenticatorImpl(ApiKeyRepository repository) {
        this.repository = repository;
    }

    @Override
    @Transactional(readOnly = true)
    public Optional<AuthenticatedApiKey> authenticate(String rawToken) {
        if (rawToken == null) return Optional.empty();
        // Limit to 3 parts because the base64url-encoded secret may itself contain '_'.
        String[] parts = rawToken.split("_", 3);
        if (parts.length != 3 || !PREFIX.equals(parts[0]) || parts[1].isEmpty() || parts[2].isEmpty()) {
            log.warn("Malformed API key (prefix/segments)");
            return Optional.empty();
        }
        String keyId = parts[1];
        String secret = parts[2];

        Optional<ApiKey> rowOpt = repository.findByKeyIdAndRevokedAtIsNull(keyId);
        if (rowOpt.isEmpty()) {
            log.warn("API key lookup failed: keyId={}", keyId);
            return Optional.empty();
        }
        ApiKey row = rowOpt.get();

        byte[] secretBytes;
        try {
            secretBytes = Base64.getUrlDecoder().decode(secret);
        } catch (IllegalArgumentException e) {
            log.warn("Malformed API key secret encoding: keyId={}", keyId);
            return Optional.empty();
        }

        byte[] computed = sha256(secretBytes);
        if (!MessageDigest.isEqual(computed, row.getSecretHash())) {
            log.warn("API key secret mismatch: keyId={}", keyId);
            return Optional.empty();
        }

        if (row.getTenant().getStatus() != TenantStatus.ACTIVE) {
            log.warn("Tenant not active for key: keyId={}, tenant={}",
                keyId, row.getTenant().getSlug());
            return Optional.empty();
        }

        return Optional.of(new AuthenticatedApiKey(
            row.getOwnerSubject(),
            row.getTenant().getId(),
            row.getTenant().getSlug(),
            Set.of("user")
        ));
    }

    private static byte[] sha256(byte[] input) {
        try {
            return MessageDigest.getInstance("SHA-256").digest(input);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 unavailable", e);
        }
    }
}
