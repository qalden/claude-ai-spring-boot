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
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;
import pl.piomin.services.api.entity.Gender;
import pl.piomin.services.api.entity.Person;
import pl.piomin.services.api.entity.Tenant;
import pl.piomin.services.api.tenancy.TenantTestSupport;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertThrows;

@DataJpaTest(excludeAutoConfiguration = SecurityAutoConfiguration.class)
@Import(PersonRepositoryTest.AuditConfig.class)
class PersonRepositoryTest {

    @EnableJpaAuditing
    static class AuditConfig {}

    private static final String OWNER_A = "owner-a";
    private static final String OWNER_B = "owner-b";

    @Autowired
    private PersonRepository repository;

    @Autowired
    private TestEntityManager entityManager;

    private Tenant tenantA;
    private Tenant tenantB;

    @BeforeEach
    void setUp() {
        tenantA = TenantTestSupport.persistDefaultTenant(entityManager);
        Tenant t = new Tenant("other", "Other Tenant");
        entityManager.persistAndFlush(t);
        tenantB = t;
    }

    private Person buildPerson(Tenant tenant, String owner, String email) {
        Person p = new Person(tenant, owner, "John", "Doe", email);
        p.updateContactDetails("+1234567890", LocalDate.of(1990, 1, 15), Gender.MALE);
        p.updateAddress("123 Main St", "Springfield", "US", "12345");
        return p;
    }

    @Test
    void savePerson_thenFindById_returnsPerson() {
        Person saved = repository.save(buildPerson(tenantA, OWNER_A, "john@example.com"));
        entityManager.flush();
        entityManager.clear();

        Optional<Person> found = repository.findById(saved.getId());

        assertThat(found).isPresent();
        assertThat(found.get().getEmail()).isEqualTo("john@example.com");
        assertThat(found.get().getOwnerSubject()).isEqualTo(OWNER_A);
        assertThat(found.get().getCreatedAt()).isNotNull();
    }

    @Test
    void findByIdAndTenantIdAndOwnerSubject_correctOwner_returnsPerson() {
        Person saved = repository.save(buildPerson(tenantA, OWNER_A, "scoped@example.com"));
        entityManager.flush();
        entityManager.clear();

        Optional<Person> found = repository.findByIdAndTenantIdAndOwnerSubject(
            saved.getId(), tenantA.getId(), OWNER_A);

        assertThat(found).isPresent();
    }

    @Test
    void findByIdAndTenantIdAndOwnerSubject_wrongOwner_returnsEmpty() {
        Person saved = repository.save(buildPerson(tenantA, OWNER_A, "secret@example.com"));
        entityManager.flush();
        entityManager.clear();

        Optional<Person> found = repository.findByIdAndTenantIdAndOwnerSubject(
            saved.getId(), tenantA.getId(), OWNER_B);

        assertThat(found).isEmpty();
    }

    @Test
    void findByIdAndTenantIdAndOwnerSubject_wrongTenant_returnsEmpty() {
        Person saved = repository.save(buildPerson(tenantA, OWNER_A, "cross@example.com"));
        entityManager.flush();
        entityManager.clear();

        Optional<Person> found = repository.findByIdAndTenantIdAndOwnerSubject(
            saved.getId(), tenantB.getId(), OWNER_A);

        assertThat(found).isEmpty();
    }

    @Test
    void findAllByTenantIdAndOwnerSubject_returnsOnlyOwnersPersons() {
        repository.save(buildPerson(tenantA, OWNER_A, "a1@example.com"));
        repository.save(buildPerson(tenantA, OWNER_A, "a2@example.com"));
        repository.save(buildPerson(tenantA, OWNER_B, "b1@example.com"));

        List<Person> aPersons = repository.findAllByTenantIdAndOwnerSubject(tenantA.getId(), OWNER_A);
        List<Person> bPersons = repository.findAllByTenantIdAndOwnerSubject(tenantA.getId(), OWNER_B);

        assertThat(aPersons).hasSize(2);
        assertThat(bPersons).hasSize(1).first().extracting(Person::getEmail).isEqualTo("b1@example.com");
    }

    @Test
    void findAllByTenantIdAndOwnerSubject_pageable_returnsFirstPage() {
        repository.save(buildPerson(tenantA, OWNER_A, "p1@example.com"));
        repository.save(buildPerson(tenantA, OWNER_A, "p2@example.com"));
        repository.save(buildPerson(tenantA, OWNER_A, "p3@example.com"));

        Page<Person> page = repository.findAllByTenantIdAndOwnerSubject(
            tenantA.getId(), OWNER_A, PageRequest.of(0, 2));

        assertThat(page.getContent()).hasSize(2);
        assertThat(page.getTotalElements()).isEqualTo(3);
        assertThat(page.getTotalPages()).isEqualTo(2);
    }

    @Test
    void findAllByTenantIdAndOwnerSubject_pageable_secondPage() {
        repository.save(buildPerson(tenantA, OWNER_A, "q1@example.com"));
        repository.save(buildPerson(tenantA, OWNER_A, "q2@example.com"));
        repository.save(buildPerson(tenantA, OWNER_A, "q3@example.com"));

        Page<Person> page = repository.findAllByTenantIdAndOwnerSubject(
            tenantA.getId(), OWNER_A, PageRequest.of(1, 2));

        assertThat(page.getContent()).hasSize(1);
        assertThat(page.getNumber()).isEqualTo(1);
    }

    @Test
    void findAllByTenantIdAndOwnerSubject_pageable_beyondBounds_returnsEmpty() {
        repository.save(buildPerson(tenantA, OWNER_A, "r1@example.com"));

        Page<Person> page = repository.findAllByTenantIdAndOwnerSubject(
            tenantA.getId(), OWNER_A, PageRequest.of(99, 10));

        assertThat(page.getContent()).isEmpty();
        assertThat(page.getTotalElements()).isEqualTo(1);
    }

    @Test
    void findAllByTenantIdAndOwnerSubject_pageable_respectsOwnerScope() {
        repository.save(buildPerson(tenantA, OWNER_A, "s1@example.com"));
        repository.save(buildPerson(tenantA, OWNER_B, "s2@example.com"));

        Page<Person> page = repository.findAllByTenantIdAndOwnerSubject(
            tenantA.getId(), OWNER_A, PageRequest.of(0, 10));

        assertThat(page.getContent()).hasSize(1);
        assertThat(page.getContent().get(0).getOwnerSubject()).isEqualTo(OWNER_A);
    }

    @Test
    void findAllByTenantIdAndOwnerSubject_pageable_sortByEmail() {
        repository.save(buildPerson(tenantA, OWNER_A, "z@example.com"));
        repository.save(buildPerson(tenantA, OWNER_A, "a@example.com"));

        Page<Person> page = repository.findAllByTenantIdAndOwnerSubject(
            tenantA.getId(), OWNER_A, PageRequest.of(0, 10, Sort.by("email").ascending()));

        assertThat(page.getContent().get(0).getEmail()).isEqualTo("a@example.com");
        assertThat(page.getContent().get(1).getEmail()).isEqualTo("z@example.com");
    }

    @Test
    void existsByIdAndTenantIdAndOwnerSubject_correctOwner_returnsTrue() {
        Person saved = repository.save(buildPerson(tenantA, OWNER_A, "exists@example.com"));
        entityManager.flush();

        assertThat(repository.existsByIdAndTenantIdAndOwnerSubject(saved.getId(), tenantA.getId(), OWNER_A)).isTrue();
    }

    @Test
    void existsByIdAndTenantIdAndOwnerSubject_wrongOwner_returnsFalse() {
        Person saved = repository.save(buildPerson(tenantA, OWNER_A, "exists2@example.com"));
        entityManager.flush();

        assertThat(repository.existsByIdAndTenantIdAndOwnerSubject(saved.getId(), tenantA.getId(), OWNER_B)).isFalse();
    }

    @Test
    void existsByIdAndTenantIdAndOwnerSubject_wrongTenant_returnsFalse() {
        Person saved = repository.save(buildPerson(tenantA, OWNER_A, "exists3@example.com"));
        entityManager.flush();

        assertThat(repository.existsByIdAndTenantIdAndOwnerSubject(saved.getId(), tenantB.getId(), OWNER_A)).isFalse();
    }

    @Test
    void deleteById_removesPersonFromDatabase() {
        Person saved = repository.save(buildPerson(tenantA, OWNER_A, "delete@example.com"));
        repository.deleteById(saved.getId());

        assertThat(repository.findById(saved.getId())).isEmpty();
    }

    @Test
    void findById_nonExistentId_returnsEmpty() {
        assertThat(repository.findById(999L)).isEmpty();
    }

    @Test
    void savePerson_duplicateEmail_sameOwner_sameTenant_throwsDataIntegrityViolation() {
        // Same tenant + same owner + same email → violates uk_person_tenant_owner_email
        repository.save(buildPerson(tenantA, OWNER_A, "dup@example.com"));

        assertThrows(DataIntegrityViolationException.class,
            () -> repository.saveAndFlush(buildPerson(tenantA, OWNER_A, "dup@example.com")));
    }

    @Test
    void savePerson_sameEmail_differentTenants_succeeds() {
        // Per-tenant isolation: same email under different tenants is allowed
        repository.saveAndFlush(buildPerson(tenantA, OWNER_A, "shared@example.com"));
        // Should not throw
        repository.saveAndFlush(buildPerson(tenantB, OWNER_A, "shared@example.com"));
    }

    // ---- Invariant tests ----

    @Test
    void constructor_nullTenant_throwsIllegalArgumentException() {
        assertThrows(IllegalArgumentException.class, () -> new Person(null, OWNER_A, "John", "Doe", "x@y.com"));
    }

    @Test
    void constructor_nullOwnerSubject_throwsIllegalArgumentException() {
        assertThrows(IllegalArgumentException.class, () -> new Person(tenantA, null, "John", "Doe", "x@y.com"));
    }

    @Test
    void constructor_blankOwnerSubject_throwsIllegalArgumentException() {
        assertThrows(IllegalArgumentException.class, () -> new Person(tenantA, " ", "John", "Doe", "x@y.com"));
    }

    @Test
    void constructor_nullFirstName_throwsIllegalArgumentException() {
        assertThrows(IllegalArgumentException.class, () -> new Person(tenantA, OWNER_A, null, "Doe", "x@y.com"));
    }

    @Test
    void constructor_blankLastName_throwsIllegalArgumentException() {
        assertThrows(IllegalArgumentException.class, () -> new Person(tenantA, OWNER_A, "John", " ", "x@y.com"));
    }

    @Test
    void constructor_invalidEmail_throwsIllegalArgumentException() {
        assertThrows(IllegalArgumentException.class, () -> new Person(tenantA, OWNER_A, "John", "Doe", "notanemail"));
    }

    @Test
    void changeEmail_invalid_throwsIllegalArgumentException() {
        Person p = buildPerson(tenantA, OWNER_A, "valid@example.com");
        assertThrows(IllegalArgumentException.class, () -> p.changeEmail("bademail"));
    }

    @Test
    void changeEmail_valid_updatesEmail() {
        Person p = buildPerson(tenantA, OWNER_A, "old@example.com");
        p.changeEmail("new@example.com");
        assertThat(p.getEmail()).isEqualTo("new@example.com");
    }

    @Test
    void updateAddress_reflectedInFlattenedGetters() {
        Person p = buildPerson(tenantA, OWNER_A, "addr@example.com");
        p.updateAddress("1 New St", "London", "GB", "EC1A");
        assertThat(p.getCity()).isEqualTo("London");
        assertThat(p.getCountry()).isEqualTo("GB");
    }

    @Test
    void equalsHashCode_sameIdEntities_areEqual() {
        Person saved = repository.save(buildPerson(tenantA, OWNER_A, "eq@example.com"));
        entityManager.flush();
        entityManager.clear();

        Person reloaded = repository.findById(saved.getId()).orElseThrow();
        assertThat(reloaded).isEqualTo(saved);
        assertThat(reloaded.hashCode()).isEqualTo(saved.hashCode());
    }
}
