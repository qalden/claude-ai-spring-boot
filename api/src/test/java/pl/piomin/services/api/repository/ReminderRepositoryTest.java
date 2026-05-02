package pl.piomin.services.api.repository;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.security.servlet.SecurityAutoConfiguration;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.boot.test.autoconfigure.orm.jpa.TestEntityManager;
import org.springframework.context.annotation.Import;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;
import pl.piomin.services.api.entity.Person;
import pl.piomin.services.api.entity.Reminder;
import pl.piomin.services.api.entity.ReminderPriority;
import pl.piomin.services.api.entity.ReminderStatus;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertThrows;

@DataJpaTest(excludeAutoConfiguration = SecurityAutoConfiguration.class)
@Import(ReminderRepositoryTest.AuditConfig.class)
class ReminderRepositoryTest {

    private static final String OWNER_A = "owner-a";
    private static final String OWNER_B = "owner-b";

    @EnableJpaAuditing
    static class AuditConfig {}

    @Autowired
    private ReminderRepository repository;

    @Autowired
    private PersonRepository personRepository;

    @Autowired
    private TestEntityManager entityManager;

    private Person persistPerson(String owner, String email) {
        return personRepository.save(new Person(owner, "John", "Doe", email));
    }

    private Reminder buildReminder(String owner, Person person, String title) {
        return new Reminder(owner, title, LocalDateTime.now().plusDays(1), person);
    }

    @Test
    void saveReminder_thenFindById_returnsReminderWithPerson() {
        Person owner = persistPerson(OWNER_A, "owner1@example.com");
        Reminder saved = repository.save(buildReminder(OWNER_A, owner, "Buy groceries"));
        entityManager.flush();
        entityManager.clear();

        Optional<Reminder> found = repository.findById(saved.getId());

        assertThat(found).isPresent();
        assertThat(found.get().getTitle()).isEqualTo("Buy groceries");
        assertThat(found.get().getOwnerSubject()).isEqualTo(OWNER_A);
        assertThat(found.get().getPerson().getEmail()).isEqualTo("owner1@example.com");
        assertThat(found.get().getCreatedAt()).isNotNull();
    }

    @Test
    void findAllByOwnerSubject_returnsOnlyOwnersReminders() {
        Person personA = persistPerson(OWNER_A, "a@example.com");
        Person personB = persistPerson(OWNER_B, "b@example.com");
        repository.save(buildReminder(OWNER_A, personA, "A-1"));
        repository.save(buildReminder(OWNER_A, personA, "A-2"));
        repository.save(buildReminder(OWNER_B, personB, "B-1"));

        List<Reminder> aReminders = repository.findAllByOwnerSubject(OWNER_A);

        assertThat(aReminders).hasSize(2)
            .extracting(Reminder::getTitle).containsExactlyInAnyOrder("A-1", "A-2");
    }

    @Test
    void findByIdAndOwnerSubject_correctOwner_returnsReminder() {
        Person owner = persistPerson(OWNER_A, "scoped@example.com");
        Reminder saved = repository.save(buildReminder(OWNER_A, owner, "Mine"));
        entityManager.flush();

        Optional<Reminder> found = repository.findByIdAndOwnerSubject(saved.getId(), OWNER_A);

        assertThat(found).isPresent();
    }

    @Test
    void findByIdAndOwnerSubject_wrongOwner_returnsEmpty() {
        Person owner = persistPerson(OWNER_A, "secret@example.com");
        Reminder saved = repository.save(buildReminder(OWNER_A, owner, "Confidential"));
        entityManager.flush();

        Optional<Reminder> found = repository.findByIdAndOwnerSubject(saved.getId(), OWNER_B);

        assertThat(found).isEmpty();
    }

    @Test
    void findByPersonIdAndOwnerSubject_returnsOnlyOwnersScoped() {
        Person personA = persistPerson(OWNER_A, "pa@example.com");
        Person personB = persistPerson(OWNER_B, "pb@example.com");
        repository.save(buildReminder(OWNER_A, personA, "A-1"));
        repository.save(buildReminder(OWNER_A, personA, "A-2"));
        repository.save(buildReminder(OWNER_B, personB, "B-1"));

        List<Reminder> aReminders = repository.findByPersonIdAndOwnerSubject(personA.getId(), OWNER_A);
        List<Reminder> bAttempt = repository.findByPersonIdAndOwnerSubject(personA.getId(), OWNER_B);

        assertThat(aReminders).hasSize(2);
        assertThat(bAttempt).isEmpty();
    }

    @Test
    void deleteById_removesReminderFromDatabase() {
        Person owner = persistPerson(OWNER_A, "del@example.com");
        Reminder saved = repository.save(buildReminder(OWNER_A, owner, "To delete"));
        repository.deleteById(saved.getId());

        assertThat(repository.findById(saved.getId())).isEmpty();
    }

    @Test
    void updateExistingReminder_preservesCreatedAt() {
        Person owner = persistPerson(OWNER_A, "upd@example.com");
        Reminder saved = repository.save(buildReminder(OWNER_A, owner, "Original"));
        entityManager.flush();
        entityManager.clear();
        LocalDateTime originalCreatedAt = repository.findById(saved.getId()).orElseThrow().getCreatedAt();

        Reminder reloaded = repository.findById(saved.getId()).orElseThrow();
        reloaded.updateDetails("Updated", null);
        repository.save(reloaded);
        entityManager.flush();
        entityManager.clear();

        Reminder afterUpdate = repository.findById(saved.getId()).orElseThrow();
        assertThat(afterUpdate.getTitle()).isEqualTo("Updated");
        assertThat(afterUpdate.getCreatedAt()).isEqualTo(originalCreatedAt);
    }

    // ---- Behavior / invariant tests ----

    @Test
    void constructor_nullOwnerSubject_throwsIllegalArgumentException() {
        Person owner = persistPerson(OWNER_A, "noowner@example.com");
        assertThrows(IllegalArgumentException.class,
            () -> new Reminder(null, "Title", LocalDateTime.now().plusDays(1), owner));
    }

    @Test
    void constructor_nullTitle_throwsIllegalArgumentException() {
        Person owner = persistPerson(OWNER_A, "ctor@example.com");
        assertThrows(IllegalArgumentException.class,
            () -> new Reminder(OWNER_A, null, LocalDateTime.now().plusDays(1), owner));
    }

    @Test
    void constructor_blankTitle_throwsIllegalArgumentException() {
        Person owner = persistPerson(OWNER_A, "blank@example.com");
        assertThrows(IllegalArgumentException.class,
            () -> new Reminder(OWNER_A, "  ", LocalDateTime.now().plusDays(1), owner));
    }

    @Test
    void constructor_nullRemindAt_throwsIllegalArgumentException() {
        Person owner = persistPerson(OWNER_A, "nulltime@example.com");
        assertThrows(IllegalArgumentException.class,
            () -> new Reminder(OWNER_A, "Title", null, owner));
    }

    @Test
    void constructor_nullPerson_throwsIllegalArgumentException() {
        assertThrows(IllegalArgumentException.class,
            () -> new Reminder(OWNER_A, "Title", LocalDateTime.now().plusDays(1), null));
    }

    @Test
    void markCompleted_pendingReminder_setsStatusCompleted() {
        Person owner = persistPerson(OWNER_A, "mc@example.com");
        Reminder r = buildReminder(OWNER_A, owner, "Finish task");
        r.markCompleted();
        assertThat(r.getStatus()).isEqualTo(ReminderStatus.COMPLETED);
    }

    @Test
    void cancel_pendingReminder_setsStatusCancelled() {
        Person owner = persistPerson(OWNER_A, "cancel@example.com");
        Reminder r = buildReminder(OWNER_A, owner, "Cancel me");
        r.cancel();
        assertThat(r.getStatus()).isEqualTo(ReminderStatus.CANCELLED);
    }

    @Test
    void reschedule_completedReminder_throwsIllegalStateException() {
        Person owner = persistPerson(OWNER_A, "reschd@example.com");
        Reminder r = buildReminder(OWNER_A, owner, "Done");
        r.markCompleted();
        assertThrows(IllegalStateException.class,
            () -> r.reschedule(LocalDateTime.now().plusDays(5)));
    }

    @Test
    void reschedule_cancelledReminder_throwsIllegalStateException() {
        Person owner = persistPerson(OWNER_A, "reschd2@example.com");
        Reminder r = buildReminder(OWNER_A, owner, "Nope");
        r.cancel();
        assertThrows(IllegalStateException.class,
            () -> r.reschedule(LocalDateTime.now().plusDays(5)));
    }

    @Test
    void markCompleted_cancelledReminder_throwsIllegalStateException() {
        Person owner = persistPerson(OWNER_A, "mc2@example.com");
        Reminder r = buildReminder(OWNER_A, owner, "Already cancelled");
        r.cancel();
        assertThrows(IllegalStateException.class, r::markCompleted);
    }

    @Test
    void cancel_completedReminder_throwsIllegalStateException() {
        Person owner = persistPerson(OWNER_A, "cc@example.com");
        Reminder r = buildReminder(OWNER_A, owner, "Already done");
        r.markCompleted();
        assertThrows(IllegalStateException.class, r::cancel);
    }

    @Test
    void changePriority_nullPriority_throwsIllegalArgumentException() {
        Person owner = persistPerson(OWNER_A, "pri@example.com");
        Reminder r = buildReminder(OWNER_A, owner, "Priority test");
        assertThrows(IllegalArgumentException.class, () -> r.changePriority(null));
    }

    @Test
    void changePriority_validPriority_updatesPriority() {
        Person owner = persistPerson(OWNER_A, "pri2@example.com");
        Reminder r = buildReminder(OWNER_A, owner, "Priority update");
        r.changePriority(ReminderPriority.HIGH);
        assertThat(r.getPriority()).isEqualTo(ReminderPriority.HIGH);
    }

    @Test
    void equalsHashCode_sameIdEntities_areEqual() {
        Person owner = persistPerson(OWNER_A, "eq@example.com");
        Reminder saved = repository.save(buildReminder(OWNER_A, owner, "eq test"));
        entityManager.flush();
        entityManager.clear();

        Reminder reloaded = repository.findById(saved.getId()).orElseThrow();
        assertThat(reloaded).isEqualTo(saved);
        assertThat(reloaded.hashCode()).isEqualTo(saved.hashCode());
    }
}
