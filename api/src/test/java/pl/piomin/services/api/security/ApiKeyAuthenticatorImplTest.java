package pl.piomin.services.api.security;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import pl.piomin.services.api.entity.ApiKey;
import pl.piomin.services.api.entity.Tenant;
import pl.piomin.services.api.entity.TenantStatus;
import pl.piomin.services.api.repository.ApiKeyRepository;
import pl.piomin.services.security.AuthenticatedApiKey;

import java.lang.reflect.Field;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;
import static pl.piomin.services.api.tenancy.TenantTestSupport.transientTenantWithId;

class ApiKeyAuthenticatorImplTest {

    private final ApiKeyRepository repo = mock(ApiKeyRepository.class);
    private final ApiKeyAuthenticatorImpl authenticator = new ApiKeyAuthenticatorImpl(repo);

    private final Tenant tenant = transientTenantWithId(1L);
    private byte[] hash;
    private String plaintext;
    private String keyId;

    @BeforeEach
    void mintFixture() {
        ApiKeyMinter minter = new ApiKeyMinter();
        ApiKeyMinter.Result r = minter.mint(tenant, "alice", "ci-bot");
        hash = r.entity().getSecretHash();
        plaintext = r.plaintext();
        keyId = r.entity().getKeyId();
    }

    @Test
    void authenticate_validToken_returnsAuthenticated() {
        ApiKey row = new ApiKey(keyId, hash, tenant, "alice", "ci-bot");
        when(repo.findByKeyIdAndRevokedAtIsNull(keyId)).thenReturn(Optional.of(row));

        Optional<AuthenticatedApiKey> result = authenticator.authenticate(plaintext);

        assertThat(result).isPresent();
        assertThat(result.get().ownerSubject()).isEqualTo("alice");
        assertThat(result.get().tenantSlug()).isEqualTo("default");
        assertThat(result.get().roles()).contains("user");
    }

    @Test
    void authenticate_returnsEmpty_for_nullToken() {
        assertThat(authenticator.authenticate(null)).isEmpty();
    }

    @Test
    void authenticate_returnsEmpty_for_wrongPrefix() {
        assertThat(authenticator.authenticate("eyJ_kid_secret")).isEmpty();
    }

    @Test
    void authenticate_returnsEmpty_for_wrongSegmentCount() {
        assertThat(authenticator.authenticate("pak_only-two-parts")).isEmpty();
    }

    @Test
    void authenticate_returnsEmpty_for_unknownKeyId() {
        when(repo.findByKeyIdAndRevokedAtIsNull(any())).thenReturn(Optional.empty());

        assertThat(authenticator.authenticate(plaintext)).isEmpty();
    }

    @Test
    void authenticate_returnsEmpty_for_secretHashMismatch() {
        // Tamper the FIRST char of the secret. The last base64url char of a 32-byte
        // payload has 2 unused padding bits, so flipping it can encode the same bytes.
        String[] parts = plaintext.split("_", 3);
        char first = parts[2].charAt(0);
        char tampered = (first == 'A') ? 'B' : 'A';
        String wrongPlain = parts[0] + "_" + parts[1] + "_"
            + tampered + parts[2].substring(1);
        ApiKey row = new ApiKey(keyId, hash, tenant, "alice", "ci-bot");
        when(repo.findByKeyIdAndRevokedAtIsNull(keyId)).thenReturn(Optional.of(row));

        assertThat(authenticator.authenticate(wrongPlain)).isEmpty();
    }

    @Test
    void authenticate_returnsEmpty_for_suspendedTenant() throws Exception {
        Tenant suspended = transientTenantWithId(2L);
        Field statusField = Tenant.class.getDeclaredField("status");
        statusField.setAccessible(true);
        statusField.set(suspended, TenantStatus.SUSPENDED);
        ApiKey row = new ApiKey(keyId, hash, suspended, "alice", "ci-bot");
        when(repo.findByKeyIdAndRevokedAtIsNull(keyId)).thenReturn(Optional.of(row));

        assertThat(authenticator.authenticate(plaintext)).isEmpty();
    }
}
