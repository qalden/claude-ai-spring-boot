package pl.piomin.services.api.repository;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.security.servlet.SecurityAutoConfiguration;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.boot.test.autoconfigure.orm.jpa.TestEntityManager;
import org.springframework.context.annotation.Import;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;
import pl.piomin.services.api.entity.Person;
import pl.piomin.services.api.entity.Reminder;
import pl.piomin.services.api.entity.ReminderPriority;
import pl.piomin.services.api.entity.ReminderStatus;
import pl.piomin.services.api.entity.Tenant;
import pl.piomin.services.api.tenancy.TenantTestSupport;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertThrows;

@DataJpaTest(excludeAutoConfiguration = SecurityAutoConfiguration.class)
@Import(ReminderRepositoryTest.AuditConfig.class)
class ReminderRepositoryTest {

    @EnableJpaAuditing
    static class AuditConfig {}

    private static final String OWNER_A = "owner-a";
    private static final String OWNER_B = "owner-b";

    @Autowired
    private ReminderRepository repository;

    @Autowired
    private PersonRepository personRepository;

    @Autowired
    private TestEntityManager entityManager;

    private Tenant tenantA;

    @BeforeEach
    void setUp() {
        tenantA = TenantTestSupport.persistDefaultTenant(entityManager);
    }

    private Person persistPerson(String owner, String email) {
        return personRepository.save(new Person(tenantA, owner, "John", "Doe", email));
    }

    private Reminder buildReminder(String owner, Person person, String title) {
        return new Reminder(tenantA, owner, title, LocalDateTime.now().plusDays(1), person);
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
    void findAllByTenantIdAndOwnerSubject_returnsOnlyOwnersReminders() {
        Person personA = persistPerson(OWNER_A, "a@example.com");
        Person personB = persistPerson(OWNER_B, "b@example.com");
        repository.save(buildReminder(OWNER_A, personA, "A-1"));
        repository.save(buildReminder(OWNER_A, personA, "A-2"));
        repository.save(buildReminder(OWNER_B, personB, "B-1"));

        List<Reminder> aReminders = repository.findAllByTenantIdAndOwnerSubject(tenantA.getId(), OWNER_A);

        assertThat(aReminders).hasSize(2)
            .extracting(Reminder::getTitle).containsExactlyInAnyOrder("A-1", "A-2");
    }

    @Test
    void findAllByTenantIdAndOwnerSubject_pageable_firstPage() {
        Person personA = persistPerson(OWNER_A, "pg1@example.com");
        repository.save(buildReminder(OWNER_A, personA, "R-1"));
        repository.save(buildReminder(OWNER_A, personA, "R-2"));
        repository.save(buildReminder(OWNER_A, personA, "R-3"));

        Page<Reminder> page = repository.findAllByTenantIdAndOwnerSubject(
            tenantA.getId(), OWNER_A, PageRequest.of(0, 2));

        assertThat(page.getContent()).hasSize(2);
        assertThat(page.getTotalElements()).isEqualTo(3);
    }

    @Test
    void findAllByTenantIdAndOwnerSubject_pageable_beyondBounds_returnsEmpty() {
        Person personA = persistPerson(OWNER_A, "pg2@example.com");
        repository.save(buildReminder(OWNER_A, personA, "Only one"));

        Page<Reminder> page = repository.findAllByTenantIdAndOwnerSubject(
            tenantA.getId(), OWNER_A, PageRequest.of(99, 10));

        assertThat(page.getContent()).isEmpty();
        assertThat(page.getTotalElements()).isEqualTo(1);
    }

    @Test
    void findAllByTenantIdAndOwnerSubject_pageable_respectsOwnerScope() {
        Person personA = persistPerson(OWNER_A, "pg3@example.com");
        Person personB = persistPerson(OWNER_B, "pg4@example.com");
        repository.save(buildReminder(OWNER_A, personA, "Mine"));
        repository.save(buildReminder(OWNER_B, personB, "Theirs"));

        Page<Reminder> page = repository.findAllByTenantIdAndOwnerSubject(
            tenantA.getId(), OWNER_A, PageRequest.of(0, 10));

        assertThat(page.getContent()).hasSize(1);
        assertThat(page.getContent().get(0).getOwnerSubject()).isEqualTo(OWNER_A);
    }

    @Test
    void findByPersonIdAndTenantIdAndOwnerSubject_pageable_returnsPage() {
        Person personA = persistPerson(OWNER_A, "pp1@example.com");
        repository.save(buildReminder(OWNER_A, personA, "P-1"));
        repository.save(buildReminder(OWNER_A, personA, "P-2"));
        repository.save(buildReminder(OWNER_A, personA, "P-3"));

        Page<Reminder> page = repository.findByPersonIdAndTenantIdAndOwnerSubject(
            personA.getId(), tenantA.getId(), OWNER_A, PageRequest.of(0, 2));

        assertThat(page.getContent()).hasSize(2);
        assertThat(page.getTotalElements()).isEqualTo(3);
    }

    @Test
    void findByPersonIdAndTenantIdAndOwnerSubject_pageable_wrongOwner_returnsEmpty() {
        Person personA = persistPerson(OWNER_A, "pp2@example.com");
        repository.save(buildReminder(OWNER_A, personA, "Private"));

        Page<Reminder> page = repository.findByPersonIdAndTenantIdAndOwnerSubject(
            personA.getId(), tenantA.getId(), OWNER_B, PageRequest.of(0, 10));

        assertThat(page.getContent()).isEmpty();
    }

    @Test
    void findByIdAndTenantIdAndOwnerSubject_correctOwner_returnsReminder() {
        Person owner = persistPerson(OWNER_A, "scoped@example.com");
        Reminder saved = repository.save(buildReminder(OWNER_A, owner, "Mine"));
        entityManager.flush();

        Optional<Reminder> found = repository.findByIdAndTenantIdAndOwnerSubject(
            saved.getId(), tenantA.getId(), OWNER_A);

        assertThat(found).isPresent();
    }

    @Test
    void findByIdAndTenantIdAndOwnerSubject_wrongOwner_returnsEmpty() {
        Person owner = persistPerson(OWNER_A, "secret@example.com");
        Reminder saved = repository.save(buildReminder(OWNER_A, owner, "Confidential"));
        entityManager.flush();

        Optional<Reminder> found = repository.findByIdAndTenantIdAndOwnerSubject(
            saved.getId(), tenantA.getId(), OWNER_B);

        assertThat(found).isEmpty();
    }

    @Test
    void findByPersonIdAndTenantIdAndOwnerSubject_returnsOnlyOwnersScoped() {
        Person personA = persistPerson(OWNER_A, "pa@example.com");
        Person personB = persistPerson(OWNER_B, "pb@example.com");
        repository.save(buildReminder(OWNER_A, personA, "A-1"));
        repository.save(buildReminder(OWNER_A, personA, "A-2"));
        repository.save(buildReminder(OWNER_B, personB, "B-1"));

        List<Reminder> aReminders = repository.findByPersonIdAndTenantIdAndOwnerSubject(
            personA.getId(), tenantA.getId(), OWNER_A);
        List<Reminder> bAttempt = repository.findByPersonIdAndTenantIdAndOwnerSubject(
            personA.getId(), tenantA.getId(), OWNER_B);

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
    void constructor_nullTenant_throwsIllegalArgumentException() {
        Person owner = persistPerson(OWNER_A, "notenant@example.com");
        assertThrows(IllegalArgumentException.class,
            () -> new Reminder(null, OWNER_A, "Title", LocalDateTime.now().plusDays(1), owner));
    }

    @Test
    void constructor_nullOwnerSubject_throwsIllegalArgumentException() {
        Person owner = persistPerson(OWNER_A, "noowner@example.com");
        assertThrows(IllegalArgumentException.class,
            () -> new Reminder(tenantA, null, "Title", LocalDateTime.now().plusDays(1), owner));
    }

    @Test
    void constructor_nullTitle_throwsIllegalArgumentException() {
        Person owner = persistPerson(OWNER_A, "ctor@example.com");
        assertThrows(IllegalArgumentException.class,
            () -> new Reminder(tenantA, OWNER_A, null, LocalDateTime.now().plusDays(1), owner));
    }

    @Test
    void constructor_blankTitle_throwsIllegalArgumentException() {
        Person owner = persistPerson(OWNER_A, "blank@example.com");
        assertThrows(IllegalArgumentException.class,
            () -> new Reminder(tenantA, OWNER_A, "  ", LocalDateTime.now().plusDays(1), owner));
    }

    @Test
    void constructor_nullRemindAt_throwsIllegalArgumentException() {
        Person owner = persistPerson(OWNER_A, "nulltime@example.com");
        assertThrows(IllegalArgumentException.class,
            () -> new Reminder(tenantA, OWNER_A, "Title", null, owner));
    }

    @Test
    void constructor_nullPerson_throwsIllegalArgumentException() {
        assertThrows(IllegalArgumentException.class,
            () -> new Reminder(tenantA, OWNER_A, "Title", LocalDateTime.now().plusDays(1), null));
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
