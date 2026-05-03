package pl.piomin.services.api.repository;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.security.servlet.SecurityAutoConfiguration;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.boot.test.autoconfigure.orm.jpa.TestEntityManager;
import org.springframework.context.annotation.Import;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;
import pl.piomin.services.api.entity.ApiKey;
import pl.piomin.services.api.entity.Tenant;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@DataJpaTest(excludeAutoConfiguration = SecurityAutoConfiguration.class)
@Import(ApiKeyRepositoryTest.AuditConfig.class)
class ApiKeyRepositoryTest {

    @EnableJpaAuditing
    static class AuditConfig {}

    @Autowired private ApiKeyRepository repository;
    @Autowired private TestEntityManager em;

    private Tenant tenantA;
    private Tenant tenantB;

    @BeforeEach
    void setUp() {
        tenantA = em.persistAndFlush(new Tenant("tenant-a", "Tenant A"));
        tenantB = em.persistAndFlush(new Tenant("tenant-b", "Tenant B"));
    }

    @Test
    void findByKeyIdAndRevokedAtIsNull_returnsActiveKey() {
        ApiKey k = new ApiKey("kid-1", new byte[]{1}, tenantA, "alice", "ci");
        em.persistAndFlush(k);

        Optional<ApiKey> found = repository.findByKeyIdAndRevokedAtIsNull("kid-1");

        assertThat(found).isPresent();
    }

    @Test
    void findByKeyIdAndRevokedAtIsNull_returnsEmptyForRevokedKey() {
        ApiKey k = new ApiKey("kid-2", new byte[]{1}, tenantA, "alice", "ci");
        k.revoke();
        em.persistAndFlush(k);

        Optional<ApiKey> found = repository.findByKeyIdAndRevokedAtIsNull("kid-2");

        assertThat(found).isEmpty();
    }

    @Test
    void findByKeyIdAndRevokedAtIsNull_returnsEmptyForUnknownKeyId() {
        Optional<ApiKey> found = repository.findByKeyIdAndRevokedAtIsNull("does-not-exist");

        assertThat(found).isEmpty();
    }

    @Test
    void findByTenantAndOwnerSubject_isTenantScoped() {
        em.persistAndFlush(new ApiKey("kid-a1", new byte[]{1}, tenantA, "alice", "a-1"));
        em.persistAndFlush(new ApiKey("kid-a2", new byte[]{1}, tenantA, "alice", "a-2"));
        em.persistAndFlush(new ApiKey("kid-b1", new byte[]{1}, tenantB, "alice", "b-1"));

        Page<ApiKey> page = repository.findByTenantAndOwnerSubject(
            tenantA, "alice", PageRequest.of(0, 10));

        assertThat(page.getContent()).hasSize(2);
        assertThat(page.getContent()).allMatch(k -> k.getTenant().equals(tenantA));
    }

    @Test
    void findByIdAndTenantAndOwnerSubject_returnsEmptyForOtherUser() {
        ApiKey saved = em.persistAndFlush(new ApiKey("kid-x", new byte[]{1}, tenantA, "alice", "x"));

        Optional<ApiKey> found = repository.findByIdAndTenantAndOwnerSubject(
            saved.getId(), tenantA, "bob");

        assertThat(found).isEmpty();
    }

    @Test
    void uniqueIndex_on_keyId_isEnforced() {
        repository.saveAndFlush(new ApiKey("dup", new byte[]{1}, tenantA, "alice", "first"));

        assertThatThrownBy(() -> repository.saveAndFlush(
            new ApiKey("dup", new byte[]{1}, tenantA, "alice", "second")))
            .isInstanceOf(DataIntegrityViolationException.class);
    }
}
