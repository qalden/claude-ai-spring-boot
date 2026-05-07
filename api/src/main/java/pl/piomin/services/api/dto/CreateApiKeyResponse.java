package pl.piomin.services.api.dto;

import java.time.LocalDateTime;

/** Returned only from POST /api-keys. The {@code plaintext} field appears nowhere else. */
public record CreateApiKeyResponse(
    Long id,
    String keyId,
    String plaintext,
    String label,
    LocalDateTime createdAt
) {}
