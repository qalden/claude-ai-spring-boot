package pl.piomin.services.api.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import pl.piomin.services.api.entity.Reminder;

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
     * Counts every reminder referencing a person within a tenant, regardless of owner.
     * Used to block person deletion when reminders still exist (C4 — block-with-409 semantics).
     * Owner is intentionally not part of the predicate so the check stays correct if reminder
     * sharing is ever added — any lingering reference must prevent the delete.
     */
    long countByPersonIdAndTenantId(Long personId, Long tenantId);
}
