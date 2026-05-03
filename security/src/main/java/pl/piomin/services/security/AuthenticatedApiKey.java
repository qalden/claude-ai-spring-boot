package pl.piomin.services.security;

import java.util.Set;

/**
 * Result of a successful API-key authentication. Carries no entity reference so the
 * security module remains JPA-free.
 */
public record AuthenticatedApiKey(
    String ownerSubject,
    Long tenantId,
    String tenantSlug,
    Set<String> roles
) {
    public AuthenticatedApiKey {
        if (ownerSubject == null || ownerSubject.isBlank())
            throw new IllegalArgumentException("ownerSubject is required");
        if (tenantId == null) throw new IllegalArgumentException("tenantId is required");
        if (tenantSlug == null || tenantSlug.isBlank())
            throw new IllegalArgumentException("tenantSlug is required");
        if (roles == null) throw new IllegalArgumentException("roles is required (may be empty)");
    }
}
