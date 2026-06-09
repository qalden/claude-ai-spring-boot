package pl.piomin.services.api.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record NotificationPreferenceRequest(
    @NotBlank(message = "Default sound is required")
    @Size(max = 100, message = "Sound name must not exceed 100 characters")
    String defaultSound,

    @NotBlank(message = "Low priority sound is required")
    @Size(max = 100)
    String soundLow,

    @NotBlank(message = "Medium priority sound is required")
    @Size(max = 100)
    String soundMedium,

    @NotBlank(message = "High priority sound is required")
    @Size(max = 100)
    String soundHigh
) {}
