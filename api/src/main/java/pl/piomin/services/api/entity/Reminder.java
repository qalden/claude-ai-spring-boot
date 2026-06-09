package pl.piomin.services.api.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;
import java.util.Objects;

@Entity
@EntityListeners(AuditingEntityListener.class)
public class Reminder {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "tenant_id", nullable = false, updatable = false)
    private Tenant tenant;

    @Column(nullable = false, updatable = false)
    private String ownerSubject;

    @Column(nullable = false)
    private String title;

    @Column(length = 2000)
    private String description;

    @Column(nullable = false)
    private LocalDateTime remindAt;

    @Column(name = "snoozed_until")
    private LocalDateTime snoozedUntil;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ReminderStatus status = ReminderStatus.PENDING;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ReminderPriority priority = ReminderPriority.MEDIUM;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "person_id", nullable = false)
    private Person person;

    @CreatedDate
    @Column(updatable = false)
    private LocalDateTime createdAt;

    @LastModifiedDate
    private LocalDateTime updatedAt;

    /** For JPA. */
    protected Reminder() {}

    public Reminder(Tenant tenant, String ownerSubject, String title, String description, LocalDateTime remindAt, Person person) {
        if (tenant == null) throw new IllegalArgumentException("tenant is required");
        if (ownerSubject == null || ownerSubject.isBlank()) throw new IllegalArgumentException("ownerSubject is required");
        if (title == null || title.isBlank()) throw new IllegalArgumentException("title is required");
        if (remindAt == null) throw new IllegalArgumentException("remindAt is required");
        if (person == null) throw new IllegalArgumentException("person is required");
        this.tenant = tenant;
        this.ownerSubject = ownerSubject;
        this.title = title;
        this.description = description;
        this.remindAt = remindAt;
        this.person = person;
    }

    /** Convenience constructor — defaults description to null. */
    public Reminder(Tenant tenant, String ownerSubject, String title, LocalDateTime remindAt, Person person) {
        this(tenant, ownerSubject, title, null, remindAt, person);
    }

    // ---- Behavior methods ----

    public void updateDetails(String title, String description) {
        if (title == null || title.isBlank()) throw new IllegalArgumentException("title is required");
        this.title = title;
        this.description = description;
    }

    public void reschedule(LocalDateTime newTime) {
        if (newTime == null) throw new IllegalArgumentException("newTime is required");
        if (status == ReminderStatus.COMPLETED) {
            throw new IllegalStateException("Cannot reschedule a completed reminder");
        }
        if (status == ReminderStatus.CANCELLED) {
            throw new IllegalStateException("Cannot reschedule a cancelled reminder");
        }
        this.remindAt = newTime;
    }

    public void changePriority(ReminderPriority newPriority) {
        if (newPriority == null) throw new IllegalArgumentException("priority is required");
        this.priority = newPriority;
    }

    public void markCompleted() {
        if (status == ReminderStatus.CANCELLED) {
            throw new IllegalStateException("Cannot complete a cancelled reminder");
        }
        this.status = ReminderStatus.COMPLETED;
    }

    public void cancel() {
        if (status == ReminderStatus.COMPLETED) {
            throw new IllegalStateException("Cannot cancel a completed reminder");
        }
        this.status = ReminderStatus.CANCELLED;
    }

    // ---- Getters (no setters for id / owner / tenant / audit fields) ----

    public Long getId() { return id; }
    @JsonIgnore public Tenant getTenant() { return tenant; }
    public String getOwnerSubject() { return ownerSubject; }
    public String getTitle() { return title; }
    public String getDescription() { return description; }
    public LocalDateTime getRemindAt() { return remindAt; }
    public void setRemindAt(LocalDateTime remindAt) { this.remindAt = remindAt; }
    public LocalDateTime getSnoozedUntil() { return snoozedUntil; }
    public void setSnoozedUntil(LocalDateTime snoozedUntil) { this.snoozedUntil = snoozedUntil; }
    public ReminderStatus getStatus() { return status; }
    public ReminderPriority getPriority() { return priority; }
    public Person getPerson() { return person; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }

    // ---- JPA-safe equals/hashCode ----

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof Reminder other)) return false;
        if (id == null || other.id == null) return false;
        return Objects.equals(id, other.id);
    }

    @Override
    public int hashCode() {
        return id != null ? id.hashCode() : System.identityHashCode(this);
    }
}
