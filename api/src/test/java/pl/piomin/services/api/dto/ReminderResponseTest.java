package pl.piomin.services.api.dto;

import org.junit.jupiter.api.Test;
import pl.piomin.services.api.entity.Person;
import pl.piomin.services.api.entity.Reminder;
import pl.piomin.services.api.entity.ReminderPriority;
import pl.piomin.services.api.entity.ReminderStatus;
import pl.piomin.services.api.entity.Tenant;
import pl.piomin.services.api.tenancy.TenantTestSupport;

import java.time.LocalDateTime;

import static org.assertj.core.api.Assertions.assertThat;

class ReminderResponseTest {

    private final Tenant tenant = TenantTestSupport.transientTenantWithId(1L);

    private Reminder sampleReminder() {
        Person p = new Person(tenant, "sub1", "John", "Doe", "john@example.com");
        return new Reminder(tenant, "sub1", "Call dentist", "Bring insurance card",
                LocalDateTime.of(2030, 6, 1, 10, 0), p);
    }

    @Test
    void from_mapsAllPublicFacingFields() {
        Reminder r = sampleReminder();

        ReminderResponse dto = ReminderResponse.from(r);

        assertThat(dto.title()).isEqualTo("Call dentist");
        assertThat(dto.description()).isEqualTo("Bring insurance card");
        assertThat(dto.remindAt()).isEqualTo(LocalDateTime.of(2030, 6, 1, 10, 0));
        assertThat(dto.status()).isEqualTo(ReminderStatus.PENDING);
        assertThat(dto.priority()).isEqualTo(ReminderPriority.MEDIUM);
    }

    @Test
    void from_personSummary_containsIdentifyingFieldsOnly() {
        ReminderResponse dto = ReminderResponse.from(sampleReminder());

        ReminderResponse.PersonSummary summary = dto.person();
        assertThat(summary.firstName()).isEqualTo("John");
        assertThat(summary.lastName()).isEqualTo("Doe");
        assertThat(summary.email()).isEqualTo("john@example.com");
    }

    @Test
    void from_doesNotExposeOwnerSubjectOrTenant() {
        ReminderResponse dto = ReminderResponse.from(sampleReminder());

        var components = ReminderResponse.class.getRecordComponents();
        assertThat(components).extracting("name").doesNotContain("ownerSubject", "tenant");

        var summaryComponents = ReminderResponse.PersonSummary.class.getRecordComponents();
        assertThat(summaryComponents).extracting("name").doesNotContain("ownerSubject", "tenant");
    }

    @Test
    void from_nullDescription_isPreserved() {
        Person p = new Person(tenant, "sub1", "John", "Doe", "john@example.com");
        Reminder r = new Reminder(tenant, "sub1", "Quick note", LocalDateTime.of(2030, 1, 1, 8, 0), p);

        ReminderResponse dto = ReminderResponse.from(r);

        assertThat(dto.description()).isNull();
    }
}
