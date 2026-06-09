package pl.piomin.services.api.dto;

public record NotificationPreferenceResponse(
    String defaultSound,
    String soundLow,
    String soundMedium,
    String soundHigh
) {}
