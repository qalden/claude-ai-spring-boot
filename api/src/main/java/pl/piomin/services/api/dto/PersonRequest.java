package pl.piomin.services.api.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import pl.piomin.services.api.entity.Gender;

import java.time.LocalDate;

public record PersonRequest(
    @NotBlank @Size(max = 100) @Pattern(regexp = "^[\\p{L}\\p{N}\\s\\-.,()'']{1,100}$", message = "Invalid name format") String firstName,
    @NotBlank @Size(max = 100) @Pattern(regexp = "^[\\p{L}\\p{N}\\s\\-.,()'']{1,100}$", message = "Invalid name format") String lastName,
    @NotBlank @Email @Size(max = 255) String email,
    @Size(max = 30) String phone,
    LocalDate birthDate,
    Gender gender,
    @Size(max = 255) @Pattern(regexp = "^[\\p{L}\\p{N}\\s\\-.,/#]{1,255}$", message = "Invalid street format") String street,
    @Size(max = 100) @Pattern(regexp = "^[\\p{L}\\p{N}\\s\\-]{1,100}$", message = "Invalid city format") String city,
    @Size(max = 100) @Pattern(regexp = "^[A-Z]{2}$", message = "Country code must be 2 uppercase letters (ISO 3166-1 alpha-2)") String country,
    @Size(max = 20) @Pattern(regexp = "^[0-9]{5,10}$", message = "Zip code must be 5-10 digits") String zipCode
) {
    public boolean hasAddress() {
        return street != null || city != null || country != null || zipCode != null;
    }
}
