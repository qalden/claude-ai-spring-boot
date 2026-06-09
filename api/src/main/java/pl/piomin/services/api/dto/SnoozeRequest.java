package pl.piomin.services.api.dto;

import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDateTime;

public record SnoozeRequest(
    @NotNull(message = "snoozedUntil is required")
    @Future(message = "snoozedUntil must be in the future")
    LocalDateTime snoozedUntil
) {}
