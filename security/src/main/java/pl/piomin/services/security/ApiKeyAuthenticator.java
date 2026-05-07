package pl.piomin.services.security;

import java.util.Optional;

/**
 * Strategy for resolving a raw API-key token into an AuthenticatedApiKey.
 * The implementation lives in the {@code api} module so this module stays JPA-free.
 *
 * Returns empty for any failure mode (malformed token, unknown keyId, hash mismatch,
 * revoked key, suspended tenant). Implementations MUST NOT distinguish failure modes
 * in the return value — the caller filter logs at WARN and returns 401 either way.
 */
public interface ApiKeyAuthenticator {

    Optional<AuthenticatedApiKey> authenticate(String rawToken);
}
