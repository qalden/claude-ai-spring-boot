package pl.piomin.services.api.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import pl.piomin.services.api.entity.NotificationPreference;
import pl.piomin.services.api.entity.Tenant;

import java.util.Optional;

@Repository
public interface NotificationPreferenceRepository extends JpaRepository<NotificationPreference, Long> {
    Optional<NotificationPreference> findByTenantAndOwnerSubject(Tenant tenant, String ownerSubject);
}
