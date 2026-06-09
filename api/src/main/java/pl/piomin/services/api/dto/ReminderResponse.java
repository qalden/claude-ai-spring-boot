package pl.piomin.services.api.dto;

import pl.piomin.services.api.entity.Reminder;
import pl.piomin.services.api.entity.ReminderPriority;
import pl.piomin.services.api.entity.ReminderStatus;

import java.time.LocalDateTime;

public record ReminderResponse(
    Long id,
    String title,
    String description,
    LocalDateTime remindAt,
    LocalDateTime snoozedUntil,
    ReminderStatus status,
    ReminderPriority priority,
    PersonSummary person,
    LocalDateTime createdAt,
    LocalDateTime updatedAt
) {
    /**
     * Minimal person projection included in reminder responses to avoid exposing internal
     * fields (tenant, ownerSubject) and prevent deep nesting.
     */
    public record PersonSummary(Long id, String firstName, String lastName, String email) {
        static PersonSummary from(pl.piomin.services.api.entity.Person p) {
            return new PersonSummary(p.getId(), p.getFirstName(), p.getLastName(), p.getEmail());
        }
    }

    public static ReminderResponse from(Reminder r) {
        return new ReminderResponse(
            r.getId(),
            r.getTitle(),
            r.getDescription(),
            r.getRemindAt(),
            r.getSnoozedUntil(),
            r.getStatus(),
            r.getPriority(),
            PersonSummary.from(r.getPerson()),
            r.getCreatedAt(),
            r.getUpdatedAt()
        );
    }
}
