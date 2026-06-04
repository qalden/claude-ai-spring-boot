package pl.piomin.services.api.dto;

import org.junit.jupiter.api.Test;
import pl.piomin.services.api.entity.Address;
import pl.piomin.services.api.entity.Gender;
import pl.piomin.services.api.entity.Person;
import pl.piomin.services.api.entity.Tenant;
import pl.piomin.services.api.tenancy.TenantTestSupport;

import java.time.LocalDate;

import static org.assertj.core.api.Assertions.assertThat;

class PersonResponseTest {

    private final Tenant tenant = TenantTestSupport.transientTenantWithId(1L);

    @Test
    void from_mapsAllPublicFacingFields() {
        Person p = new Person(tenant, "sub1", "Jane", "Doe", "jane@example.com");
        p.updateContactDetails("+1", LocalDate.of(1990, 1, 15), Gender.FEMALE);
        p.updateAddress("1 Main St", "Springfield", "US", "12345");

        PersonResponse dto = PersonResponse.from(p);

        assertThat(dto.firstName()).isEqualTo("Jane");
        assertThat(dto.lastName()).isEqualTo("Doe");
        assertThat(dto.email()).isEqualTo("jane@example.com");
        assertThat(dto.phone()).isEqualTo("+1");
        assertThat(dto.birthDate()).isEqualTo(LocalDate.of(1990, 1, 15));
        assertThat(dto.gender()).isEqualTo(Gender.FEMALE);
        assertThat(dto.street()).isEqualTo("1 Main St");
        assertThat(dto.city()).isEqualTo("Springfield");
        assertThat(dto.country()).isEqualTo("US");
        assertThat(dto.zipCode()).isEqualTo("12345");
    }

    @Test
    void from_nullableFieldsAreNull_whenNotSet() {
        Person p = new Person(tenant, "sub1", "Jane", "Doe", "jane@example.com");

        PersonResponse dto = PersonResponse.from(p);

        assertThat(dto.phone()).isNull();
        assertThat(dto.birthDate()).isNull();
        assertThat(dto.gender()).isNull();
        assertThat(dto.street()).isNull();
        assertThat(dto.city()).isNull();
    }

    @Test
    void from_doesNotExposeOwnerSubjectOrTenant() {
        Person p = new Person(tenant, "internal-sub", "Jane", "Doe", "jane@example.com");

        PersonResponse dto = PersonResponse.from(p);

        // PersonResponse is a record — confirm no ownerSubject component exists by name
        var components = PersonResponse.class.getRecordComponents();
        assertThat(components).extracting("name").doesNotContain("ownerSubject", "tenant");
    }
}
