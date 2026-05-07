package pl.piomin.services.api.security;

import org.springframework.stereotype.Component;
import pl.piomin.services.api.entity.ApiKey;
import pl.piomin.services.api.entity.Tenant;

import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.util.Base64;
import java.util.UUID;

/**
 * Generates new API keys. The plaintext leaves the minter exactly once — callers must
 * persist the returned entity and forget the plaintext.
 *
 * Format: {@code pak_<uuidHex>_<base64url(32 random bytes)>}
 * Storage: {@code key_id = uuidHex}, {@code secret_hash = SHA-256(secretBytes)}.
 */
@Component
public class ApiKeyMinter {

    private static final String PREFIX = "pak";
    private static final int SECRET_BYTES = 32;
    private static final SecureRandom RANDOM;

    static {
        try {
            RANDOM = SecureRandom.getInstanceStrong();
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("No strong SecureRandom available", e);
        }
    }

    public Result mint(Tenant tenant, String ownerSubject, String label) {
        String keyId = UUID.randomUUID().toString().replace("-", "");
        byte[] secretBytes = new byte[SECRET_BYTES];
        RANDOM.nextBytes(secretBytes);
        byte[] hash = sha256(secretBytes);

        String secretEncoded = Base64.getUrlEncoder().withoutPadding().encodeToString(secretBytes);
        String plaintext = PREFIX + "_" + keyId + "_" + secretEncoded;

        ApiKey entity = new ApiKey(keyId, hash, tenant, ownerSubject, label);
        return new Result(entity, plaintext);
    }

    private static byte[] sha256(byte[] input) {
        try {
            return MessageDigest.getInstance("SHA-256").digest(input);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 unavailable", e);
        }
    }

    public record Result(ApiKey entity, String plaintext) {}
}
