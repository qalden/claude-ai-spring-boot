package pl.piomin.services.api.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pl.piomin.services.api.dto.NotificationPreferenceRequest;
import pl.piomin.services.api.dto.NotificationPreferenceResponse;
import pl.piomin.services.api.entity.NotificationPreference;
import pl.piomin.services.api.entity.Tenant;
import pl.piomin.services.api.repository.NotificationPreferenceRepository;

@Service
@Transactional(readOnly = true)
public class NotificationPreferenceService {

    private final NotificationPreferenceRepository repository;

    public NotificationPreferenceService(NotificationPreferenceRepository repository) {
        this.repository = repository;
    }

    public NotificationPreferenceResponse get(Tenant tenant, String subject) {
        NotificationPreference pref = repository.findByTenantAndOwnerSubject(tenant, subject)
            .orElse(null);
        if (pref == null) {
            return new NotificationPreferenceResponse("default", "default", "default", "default");
        }
        return new NotificationPreferenceResponse(
            pref.getDefaultSound(), pref.getSoundLow(), pref.getSoundMedium(), pref.getSoundHigh());
    }

    @Transactional
    public NotificationPreferenceResponse upsert(Tenant tenant, String subject, NotificationPreferenceRequest request) {
        NotificationPreference pref = repository.findByTenantAndOwnerSubject(tenant, subject)
            .orElseGet(() -> {
                NotificationPreference p = new NotificationPreference();
                p.setTenant(tenant);
                p.setOwnerSubject(subject);
                return p;
            });
        pref.setDefaultSound(request.defaultSound());
        pref.setSoundLow(request.soundLow());
        pref.setSoundMedium(request.soundMedium());
        pref.setSoundHigh(request.soundHigh());
        NotificationPreference saved = repository.save(pref);
        return new NotificationPreferenceResponse(
            saved.getDefaultSound(), saved.getSoundLow(), saved.getSoundMedium(), saved.getSoundHigh());
    }
}
