package pl.piomin.services.api.dto;

import pl.piomin.services.api.entity.Gender;
import pl.piomin.services.api.entity.Person;

import java.time.LocalDate;
import java.time.LocalDateTime;

public record PersonResponse(
    Long id,
    String firstName,
    String lastName,
    String email,
    String phone,
    LocalDate birthDate,
    Gender gender,
    String street,
    String city,
    String country,
    String zipCode,
    LocalDateTime createdAt,
    LocalDateTime updatedAt
) {
    public static PersonResponse from(Person p) {
        return new PersonResponse(
            p.getId(),
            p.getFirstName(),
            p.getLastName(),
            p.getEmail(),
            p.getPhone(),
            p.getBirthDate(),
            p.getGender(),
            p.getStreet(),
            p.getCity(),
            p.getCountry(),
            p.getZipCode(),
            p.getCreatedAt(),
            p.getUpdatedAt()
        );
    }
}
