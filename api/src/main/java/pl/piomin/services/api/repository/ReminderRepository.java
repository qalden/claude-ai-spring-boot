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
    List<Reminder> findAllByOwnerSubject(String ownerSubject);

    @EntityGraph(attributePaths = "person")
    Page<Reminder> findAllByOwnerSubject(String ownerSubject, Pageable pageable);

    @EntityGraph(attributePaths = "person")
    Optional<Reminder> findByIdAndOwnerSubject(Long id, String ownerSubject);

    @EntityGraph(attributePaths = "person")
    List<Reminder> findByPersonIdAndOwnerSubject(Long personId, String ownerSubject);

    @EntityGraph(attributePaths = "person")
    Page<Reminder> findByPersonIdAndOwnerSubject(Long personId, String ownerSubject, Pageable pageable);
}
