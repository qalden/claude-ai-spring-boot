package pl.piomin.services.api.repository;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.security.servlet.SecurityAutoConfiguration;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.boot.test.autoconfigure.orm.jpa.TestEntityManager;
import org.springframework.context.annotation.Import;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;
import pl.piomin.services.api.entity.Tenant;
import pl.piomin.services.api.entity.TenantStatus;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertThrows;

@DataJpaTest(excludeAutoConfiguration = SecurityAutoConfiguration.class)
@Import(TenantRepositoryTest.AuditConfig.class)
class TenantRepositoryTest {

    @EnableJpaAuditing
    static class AuditConfig {}

    @Autowired
    private TenantRepository repository;

    @Autowired
    private TestEntityManager entityManager;

    @Test
    void saveTenant_thenFindById_returnsTenant() {
        Tenant saved = repository.save(new Tenant("acme", "Acme Corp"));
        entityManager.flush();
        entityManager.clear();

        Optional<Tenant> found = repository.findById(saved.getId());

        assertThat(found).isPresent();
        assertThat(found.get().getSlug()).isEqualTo("acme");
        assertThat(found.get().getName()).isEqualTo("Acme Corp");
        assertThat(found.get().getStatus()).isEqualTo(TenantStatus.ACTIVE);
        assertThat(found.get().getCreatedAt()).isNotNull();
    }

    @Test
    void saveTenant_assignsExternalId() {
        Tenant saved = repository.save(new Tenant("ext-id-test", "Test Tenant"));
        entityManager.flush();
        entityManager.clear();

        Tenant found = repository.findById(saved.getId()).orElseThrow();
        assertThat(found.getExternalId()).isNotNull();
    }

    @Test
    void findBySlug_existingSlug_returnsTenant() {
        repository.saveAndFlush(new Tenant("findme", "Find Me Tenant"));
        entityManager.clear();

        Optional<Tenant> found = repository.findBySlug("findme");

        assertThat(found).isPresent();
        assertThat(found.get().getName()).isEqualTo("Find Me Tenant");
    }

    @Test
    void findBySlug_nonExistentSlug_returnsEmpty() {
        Optional<Tenant> found = repository.findBySlug("does-not-exist");
        assertThat(found).isEmpty();
    }

    @Test
    void saveTenant_duplicateSlug_throwsDataIntegrityViolation() {
        repository.saveAndFlush(new Tenant("dup-slug", "First"));

        assertThrows(DataIntegrityViolationException.class,
            () -> repository.saveAndFlush(new Tenant("dup-slug", "Second")));
    }

    @Test
    void saveTenant_statusDefaultsToActive() {
        Tenant saved = repository.saveAndFlush(new Tenant("status-check", "Status Tenant"));
        entityManager.clear();

        Tenant found = repository.findById(saved.getId()).orElseThrow();
        assertThat(found.getStatus()).isEqualTo(TenantStatus.ACTIVE);
    }

    @Test
    void constructor_nullSlug_throwsIllegalArgumentException() {
        assertThrows(IllegalArgumentException.class, () -> new Tenant(null, "Name"));
    }

    @Test
    void constructor_blankSlug_throwsIllegalArgumentException() {
        assertThrows(IllegalArgumentException.class, () -> new Tenant("  ", "Name"));
    }

    @Test
    void constructor_nullName_throwsIllegalArgumentException() {
        assertThrows(IllegalArgumentException.class, () -> new Tenant("slug", null));
    }

    @Test
    void constructor_blankName_throwsIllegalArgumentException() {
        assertThrows(IllegalArgumentException.class, () -> new Tenant("slug", "  "));
    }

    @Test
    void equalsHashCode_sameIdEntities_areEqual() {
        Tenant saved = repository.saveAndFlush(new Tenant("eq-test", "Eq Tenant"));
        entityManager.clear();

        Tenant reloaded = repository.findById(saved.getId()).orElseThrow();
        assertThat(reloaded).isEqualTo(saved);
        assertThat(reloaded.hashCode()).isEqualTo(saved.hashCode());
    }
}
