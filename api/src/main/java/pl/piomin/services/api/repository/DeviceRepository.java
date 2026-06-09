package pl.piomin.services.api.repository;

import pl.piomin.services.api.entity.Device;
import pl.piomin.services.api.entity.Tenant;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DeviceRepository extends JpaRepository<Device, Long> {

    Optional<Device> findByTenantAndOwnerSubjectAndPushToken(Tenant tenant, String ownerSubject, String pushToken);

    void deleteByTenantAndOwnerSubjectAndPushToken(Tenant tenant, String ownerSubject, String pushToken);

    List<Device> findByTenantAndOwnerSubject(Tenant tenant, String ownerSubject);

    List<Device> findByTenant(Tenant tenant);
}
