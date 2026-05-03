package pl.piomin.services.api.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import pl.piomin.services.api.entity.ApiKey;
import pl.piomin.services.api.entity.Tenant;

import java.util.Optional;

public interface ApiKeyRepository extends JpaRepository<ApiKey, Long> {

    Optional<ApiKey> findByKeyIdAndRevokedAtIsNull(String keyId);

    Page<ApiKey> findByTenantAndOwnerSubject(Tenant tenant, String ownerSubject, Pageable pageable);

    Optional<ApiKey> findByIdAndTenantAndOwnerSubject(Long id, Tenant tenant, String ownerSubject);
}
