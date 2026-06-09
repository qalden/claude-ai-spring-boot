package pl.piomin.services.api.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pl.piomin.services.api.dto.DeviceRequest;
import pl.piomin.services.api.entity.Device;
import pl.piomin.services.api.entity.Tenant;
import pl.piomin.services.api.repository.DeviceRepository;
import pl.piomin.services.api.tenancy.TenantContextHolder;

@Service
@Transactional(readOnly = true)
public class DeviceService {

    private final DeviceRepository deviceRepository;

    public DeviceService(DeviceRepository deviceRepository) {
        this.deviceRepository = deviceRepository;
    }

    @Transactional
    public void register(String ownerSubject, DeviceRequest request) {
        Tenant tenant = TenantContextHolder.getCurrentOrThrow();
        boolean exists = deviceRepository.findByTenantAndOwnerSubjectAndPushToken(
            tenant, ownerSubject, request.pushToken()).isPresent();
        if (!exists) {
            Device device = new Device(
                tenant,
                ownerSubject,
                request.pushToken(),
                Device.Platform.valueOf(request.platform().toUpperCase())
            );
            deviceRepository.save(device);
        }
    }

    @Transactional
    public void unregister(String ownerSubject, String pushToken) {
        Tenant tenant = TenantContextHolder.getCurrentOrThrow();
        deviceRepository.deleteByTenantAndOwnerSubjectAndPushToken(tenant, ownerSubject, pushToken);
    }
}
