package pl.piomin.services.api.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import pl.piomin.services.api.entity.Person;

import java.util.List;
import java.util.Optional;

public interface PersonRepository extends JpaRepository<Person, Long> {

    List<Person> findAllByTenantIdAndOwnerSubject(Long tenantId, String ownerSubject);

    Page<Person> findAllByTenantIdAndOwnerSubject(Long tenantId, String ownerSubject, Pageable pageable);

    Optional<Person> findByIdAndTenantIdAndOwnerSubject(Long id, Long tenantId, String ownerSubject);

    boolean existsByIdAndTenantIdAndOwnerSubject(Long id, Long tenantId, String ownerSubject);

    void deleteByIdAndTenantIdAndOwnerSubject(Long id, Long tenantId, String ownerSubject);
}
