package pl.piomin.services.api.web;

/**
 * Thrown when a state-machine transition on a Reminder is invalid (e.g. reverting to PENDING,
 * rescheduling a completed reminder). Maps to HTTP 422 Unprocessable Content because the request
 * is syntactically valid but semantically rejected by the domain model — it is not a resource
 * conflict (409) and not a client data error (400).
 */
public class ReminderStateException extends RuntimeException {

    public ReminderStateException(String message) {
        super(message);
    }
}
