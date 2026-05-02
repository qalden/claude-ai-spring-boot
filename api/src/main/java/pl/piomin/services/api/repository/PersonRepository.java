package pl.piomin.services.api.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import pl.piomin.services.api.entity.Person;

import java.util.List;
import java.util.Optional;

public interface PersonRepository extends JpaRepository<Person, Long> {

    List<Person> findAllByOwnerSubject(String ownerSubject);

    Page<Person> findAllByOwnerSubject(String ownerSubject, Pageable pageable);

    Optional<Person> findByIdAndOwnerSubject(Long id, String ownerSubject);

    boolean existsByIdAndOwnerSubject(Long id, String ownerSubject);
}
