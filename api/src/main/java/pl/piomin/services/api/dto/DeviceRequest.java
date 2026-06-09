package pl.piomin.services.api.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record DeviceRequest(
    @NotBlank(message = "Push token is required")
    @Size(max = 512, message = "Push token must not exceed 512 characters")
    String pushToken,

    @NotNull(message = "Platform is required")
    @Pattern(regexp = "^(IOS|ANDROID)$", flags = Pattern.Flag.CASE_INSENSITIVE,
        message = "Platform must be either IOS or ANDROID")
    String platform
) {}
