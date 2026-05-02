package pl.piomin.services.api.repository;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.security.servlet.SecurityAutoConfiguration;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.boot.test.autoconfigure.orm.jpa.TestEntityManager;
import org.springframework.context.annotation.Import;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;
import pl.piomin.services.api.entity.Gender;
import pl.piomin.services.api.entity.Person;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertThrows;

@DataJpaTest(excludeAutoConfiguration = SecurityAutoConfiguration.class)
@Import(PersonRepositoryTest.AuditConfig.class)
class PersonRepositoryTest {

    private static final String OWNER_A = "owner-a";
    private static final String OWNER_B = "owner-b";

    @EnableJpaAuditing
    static class AuditConfig {}

    @Autowired
    private PersonRepository repository;

    @Autowired
    private TestEntityManager entityManager;

    private Person buildPerson(String owner, String email) {
        Person p = new Person(owner, "John", "Doe", email);
        p.updateContactDetails("+1234567890", LocalDate.of(1990, 1, 15), Gender.MALE);
        p.updateAddress("123 Main St", "Springfield", "US", "12345");
        return p;
    }

    @Test
    void savePerson_thenFindById_returnsPerson() {
        Person saved = repository.save(buildPerson(OWNER_A, "john@example.com"));
        entityManager.flush();
        entityManager.clear();

        Optional<Person> found = repository.findById(saved.getId());

        assertThat(found).isPresent();
        assertThat(found.get().getEmail()).isEqualTo("john@example.com");
        assertThat(found.get().getOwnerSubject()).isEqualTo(OWNER_A);
        assertThat(found.get().getCreatedAt()).isNotNull();
    }

    @Test
    void findByIdAndOwnerSubject_correctOwner_returnsPerson() {
        Person saved = repository.save(buildPerson(OWNER_A, "scoped@example.com"));
        entityManager.flush();
        entityManager.clear();

        Optional<Person> found = repository.findByIdAndOwnerSubject(saved.getId(), OWNER_A);

        assertThat(found).isPresent();
    }

    @Test
    void findByIdAndOwnerSubject_wrongOwner_returnsEmpty() {
        Person saved = repository.save(buildPerson(OWNER_A, "secret@example.com"));
        entityManager.flush();
        entityManager.clear();

        Optional<Person> found = repository.findByIdAndOwnerSubject(saved.getId(), OWNER_B);

        assertThat(found).isEmpty();
    }

    @Test
    void findAllByOwnerSubject_returnsOnlyOwnersPersons() {
        repository.save(buildPerson(OWNER_A, "a1@example.com"));
        repository.save(buildPerson(OWNER_A, "a2@example.com"));
        repository.save(buildPerson(OWNER_B, "b1@example.com"));

        List<Person> aPersons = repository.findAllByOwnerSubject(OWNER_A);
        List<Person> bPersons = repository.findAllByOwnerSubject(OWNER_B);

        assertThat(aPersons).hasSize(2);
        assertThat(bPersons).hasSize(1).first().extracting(Person::getEmail).isEqualTo("b1@example.com");
    }

    @Test
    void existsByIdAndOwnerSubject_correctOwner_returnsTrue() {
        Person saved = repository.save(buildPerson(OWNER_A, "exists@example.com"));
        entityManager.flush();

        assertThat(repository.existsByIdAndOwnerSubject(saved.getId(), OWNER_A)).isTrue();
    }

    @Test
    void existsByIdAndOwnerSubject_wrongOwner_returnsFalse() {
        Person saved = repository.save(buildPerson(OWNER_A, "exists2@example.com"));
        entityManager.flush();

        assertThat(repository.existsByIdAndOwnerSubject(saved.getId(), OWNER_B)).isFalse();
    }

    @Test
    void deleteById_removesPersonFromDatabase() {
        Person saved = repository.save(buildPerson(OWNER_A, "delete@example.com"));
        repository.deleteById(saved.getId());

        assertThat(repository.findById(saved.getId())).isEmpty();
    }

    @Test
    void findById_nonExistentId_returnsEmpty() {
        assertThat(repository.findById(999L)).isEmpty();
    }

    @Test
    void savePerson_duplicateEmail_throwsDataIntegrityViolation() {
        repository.save(buildPerson(OWNER_A, "dup@example.com"));

        assertThrows(DataIntegrityViolationException.class,
            () -> repository.saveAndFlush(buildPerson(OWNER_A, "dup@example.com")));
    }

    // ---- Invariant tests ----

    @Test
    void constructor_nullOwnerSubject_throwsIllegalArgumentException() {
        assertThrows(IllegalArgumentException.class, () -> new Person(null, "John", "Doe", "x@y.com"));
    }

    @Test
    void constructor_nullFirstName_throwsIllegalArgumentException() {
        assertThrows(IllegalArgumentException.class, () -> new Person(OWNER_A, null, "Doe", "x@y.com"));
    }

    @Test
    void constructor_blankLastName_throwsIllegalArgumentException() {
        assertThrows(IllegalArgumentException.class, () -> new Person(OWNER_A, "John", " ", "x@y.com"));
    }

    @Test
    void constructor_invalidEmail_throwsIllegalArgumentException() {
        assertThrows(IllegalArgumentException.class, () -> new Person(OWNER_A, "John", "Doe", "notanemail"));
    }

    @Test
    void changeEmail_invalid_throwsIllegalArgumentException() {
        Person p = buildPerson(OWNER_A, "valid@example.com");
        assertThrows(IllegalArgumentException.class, () -> p.changeEmail("bademail"));
    }

    @Test
    void changeEmail_valid_updatesEmail() {
        Person p = buildPerson(OWNER_A, "old@example.com");
        p.changeEmail("new@example.com");
        assertThat(p.getEmail()).isEqualTo("new@example.com");
    }

    @Test
    void updateAddress_reflectedInFlattenedGetters() {
        Person p = buildPerson(OWNER_A, "addr@example.com");
        p.updateAddress("1 New St", "London", "GB", "EC1A");
        assertThat(p.getCity()).isEqualTo("London");
        assertThat(p.getCountry()).isEqualTo("GB");
    }

    @Test
    void equalsHashCode_sameIdEntities_areEqual() {
        Person saved = repository.save(buildPerson(OWNER_A, "eq@example.com"));
        entityManager.flush();
        entityManager.clear();

        Person reloaded = repository.findById(saved.getId()).orElseThrow();
        assertThat(reloaded).isEqualTo(saved);
        assertThat(reloaded.hashCode()).isEqualTo(saved.hashCode());
    }
}
