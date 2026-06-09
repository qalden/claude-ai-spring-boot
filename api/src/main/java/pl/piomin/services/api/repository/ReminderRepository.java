package pl.piomin.services.api.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import pl.piomin.services.api.entity.Reminder;
import pl.piomin.services.api.entity.ReminderStatus;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface ReminderRepository extends JpaRepository<Reminder, Long> {

    @EntityGraph(attributePaths = "person")
    List<Reminder> findAllByTenantIdAndOwnerSubject(Long tenantId, String ownerSubject);

    @EntityGraph(attributePaths = "person")
    Page<Reminder> findAllByTenantIdAndOwnerSubject(Long tenantId, String ownerSubject, Pageable pageable);

    @EntityGraph(attributePaths = "person")
    Optional<Reminder> findByIdAndTenantIdAndOwnerSubject(Long id, Long tenantId, String ownerSubject);

    @EntityGraph(attributePaths = "person")
    List<Reminder> findByPersonIdAndTenantIdAndOwnerSubject(Long personId, Long tenantId, String ownerSubject);

    @EntityGraph(attributePaths = "person")
    Page<Reminder> findByPersonIdAndTenantIdAndOwnerSubject(Long personId, Long tenantId, String ownerSubject, Pageable pageable);

    /**
     * Counts reminders referencing a person within a tenant and owned by the requesting subject.
     * Used to block person deletion when the caller's reminders still exist (block-with-409 semantics).
     * Scoping by ownerSubject prevents user B's reminders from blocking user A's delete and
     * avoids disclosing the existence of records owned by other users.
     */
    long countByPersonIdAndTenantIdAndOwnerSubject(Long personId, Long tenantId, String ownerSubject);

    void deleteByIdAndTenantIdAndOwnerSubject(Long id, Long tenantId, String ownerSubject);

    /**
     * Finds all PENDING reminders due within a time window (e.g., past minute).
     * Used by the reminder scheduler to find reminders that should trigger push notifications.
     * The window is: from <= remindAt < to (exclusive end).
     */
    List<Reminder> findByStatusAndRemindAtBetween(ReminderStatus status, LocalDateTime from, LocalDateTime to);
}
