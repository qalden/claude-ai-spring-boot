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

    @EnableJpaAuditing
    static class AuditConfig {}

    @Autowired
    private PersonRepository repository;

    @Autowired
    private TestEntityManager entityManager;

    private Person buildPerson(String email) {
        Person p = new Person();
        p.setFirstName("John");
        p.setLastName("Doe");
        p.setEmail(email);
        p.setPhone("+1234567890");
        p.setBirthDate(LocalDate.of(1990, 1, 15));
        p.setGender(Gender.MALE);
        p.setStreet("123 Main St");
        p.setCity("Springfield");
        p.setCountry("US");
        p.setZipCode("12345");
        return p;
    }

    @Test
    void savePerson_thenFindById_returnsPerson() {
        Person saved = repository.save(buildPerson("john@example.com"));
        entityManager.flush();
        entityManager.clear();

        Optional<Person> found = repository.findById(saved.getId());

        assertThat(found).isPresent();
        assertThat(found.get().getEmail()).isEqualTo("john@example.com");
        assertThat(found.get().getCreatedAt()).isNotNull();
    }

    @Test
    void findAll_returnsAllSavedPersons() {
        repository.save(buildPerson("alice@example.com"));
        repository.save(buildPerson("bob@example.com"));

        List<Person> all = repository.findAll();

        assertThat(all).hasSize(2);
    }

    @Test
    void deleteById_removesPersonFromDatabase() {
        Person saved = repository.save(buildPerson("delete@example.com"));
        repository.deleteById(saved.getId());

        assertThat(repository.findById(saved.getId())).isEmpty();
    }

    @Test
    void findById_nonExistentId_returnsEmpty() {
        assertThat(repository.findById(999L)).isEmpty();
    }

    @Test
    void savePerson_duplicateEmail_throwsDataIntegrityViolationException() {
        repository.save(buildPerson("dup@example.com"));

        assertThrows(DataIntegrityViolationException.class,
            () -> repository.saveAndFlush(buildPerson("dup@example.com")));
    }
}
