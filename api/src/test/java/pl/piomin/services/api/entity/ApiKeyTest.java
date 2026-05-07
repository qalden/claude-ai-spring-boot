package pl.piomin.services.api.entity;

import org.junit.jupiter.api.Test;

import java.time.LocalDateTime;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static pl.piomin.services.api.tenancy.TenantTestSupport.transientTenantWithId;

class ApiKeyTest {

    private final Tenant tenant = transientTenantWithId(1L);
    private final byte[] hash = new byte[]{1, 2, 3};

    @Test
    void constructor_rejects_nullTenant() {
        assertThatThrownBy(() -> new ApiKey("kid", hash, null, "alice", "ci-bot"))
            .isInstanceOf(IllegalArgumentException.class)
            .hasMessageContaining("tenant");
    }

    @Test
    void constructor_rejects_blankOwnerSubject() {
        assertThatThrownBy(() -> new ApiKey("kid", hash, tenant, " ", "ci-bot"))
            .isInstanceOf(IllegalArgumentException.class)
            .hasMessageContaining("ownerSubject");
    }

    @Test
    void constructor_rejects_blankLabel() {
        assertThatThrownBy(() -> new ApiKey("kid", hash, tenant, "alice", ""))
            .isInstanceOf(IllegalArgumentException.class)
            .hasMessageContaining("label");
    }

    @Test
    void constructor_rejects_blankKeyId() {
        assertThatThrownBy(() -> new ApiKey("", hash, tenant, "alice", "ci-bot"))
            .isInstanceOf(IllegalArgumentException.class)
            .hasMessageContaining("keyId");
    }

    @Test
    void constructor_rejects_nullSecretHash() {
        assertThatThrownBy(() -> new ApiKey("kid", null, tenant, "alice", "ci-bot"))
            .isInstanceOf(IllegalArgumentException.class)
            .hasMessageContaining("secretHash");
    }

    @Test
    void revoke_setsRevokedAt() {
        ApiKey key = new ApiKey("kid", hash, tenant, "alice", "ci-bot");
        assertThat(key.getRevokedAt()).isNull();

        key.revoke();

        assertThat(key.getRevokedAt()).isNotNull();
    }

    @Test
    void revoke_isIdempotent() throws InterruptedException {
        ApiKey key = new ApiKey("kid", hash, tenant, "alice", "ci-bot");
        key.revoke();
        LocalDateTime first = key.getRevokedAt();

        Thread.sleep(2);
        key.revoke();

        assertThat(key.getRevokedAt()).isEqualTo(first);
    }

    @Test
    void noPublicSetter_for_id() {
        assertThat(publicSettersOf(ApiKey.class)).doesNotContain("setId");
    }

    @Test
    void noPublicSetter_for_keyId() {
        assertThat(publicSettersOf(ApiKey.class)).doesNotContain("setKeyId");
    }

    @Test
    void noPublicSetter_for_secretHash() {
        assertThat(publicSettersOf(ApiKey.class)).doesNotContain("setSecretHash");
    }

    @Test
    void noPublicSetter_for_createdAt() {
        assertThat(publicSettersOf(ApiKey.class)).doesNotContain("setCreatedAt");
    }

    private static java.util.List<String> publicSettersOf(Class<?> clazz) {
        return java.util.Arrays.stream(clazz.getMethods())
            .map(java.lang.reflect.Method::getName)
            .filter(n -> n.startsWith("set"))
            .toList();
    }
}
