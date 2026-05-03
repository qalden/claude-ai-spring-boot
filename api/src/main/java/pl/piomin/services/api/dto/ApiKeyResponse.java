package pl.piomin.services.api.dto;

import java.time.LocalDateTime;

public record ApiKeyResponse(
    Long id,
    String keyId,
    String label,
    LocalDateTime createdAt,
    LocalDateTime revokedAt
) {}
