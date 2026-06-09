package pl.piomin.services.api.controller;

import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;
import pl.piomin.services.api.dto.NotificationPreferenceRequest;
import pl.piomin.services.api.dto.NotificationPreferenceResponse;
import pl.piomin.services.api.security.CurrentUser;
import pl.piomin.services.api.service.NotificationPreferenceService;
import pl.piomin.services.api.tenancy.TenantContextHolder;

@RestController
@RequestMapping("/api/v1/preferences/notifications")
public class NotificationPreferenceController {

    private final NotificationPreferenceService service;

    public NotificationPreferenceController(NotificationPreferenceService service) {
        this.service = service;
    }

    @GetMapping
    public NotificationPreferenceResponse get(@CurrentUser String userId) {
        return service.get(TenantContextHolder.getCurrentOrThrow(), userId);
    }

    @PutMapping
    public NotificationPreferenceResponse update(@Valid @RequestBody NotificationPreferenceRequest request,
                                                  @CurrentUser String userId) {
        return service.upsert(TenantContextHolder.getCurrentOrThrow(), userId, request);
    }
}
