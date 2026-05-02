package pl.piomin.services.api.dto;

import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import pl.piomin.services.api.entity.ReminderPriority;

import java.time.LocalDateTime;

public record ReminderCreateRequest(
    @NotBlank @Size(max = 255) String title,
    @Size(max = 2000) String description,
    @NotNull @Future LocalDateTime remindAt,
    ReminderPriority priority,
    @NotNull Long personId
) {}
