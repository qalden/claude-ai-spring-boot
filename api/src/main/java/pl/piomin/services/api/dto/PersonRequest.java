package pl.piomin.services.api.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import pl.piomin.services.api.entity.Gender;

import java.time.LocalDate;

public record PersonRequest(
    @NotBlank @Size(max = 100) String firstName,
    @NotBlank @Size(max = 100) String lastName,
    @NotBlank @Email @Size(max = 255) String email,
    @Size(max = 30) String phone,
    LocalDate birthDate,
    Gender gender,
    @Size(max = 255) String street,
    @Size(max = 100) String city,
    @Size(max = 100) String country,
    @Size(max = 20) String zipCode
) {
    public boolean hasAddress() {
        return street != null || city != null || country != null || zipCode != null;
    }
}
