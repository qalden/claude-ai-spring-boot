package pl.piomin.services.api.service;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pl.piomin.services.api.dto.ReminderCreateRequest;
import pl.piomin.services.api.dto.ReminderUpdateRequest;
import pl.piomin.services.api.entity.Person;
import pl.piomin.services.api.entity.Reminder;
import pl.piomin.services.api.entity.ReminderStatus;
import pl.piomin.services.api.entity.Tenant;
import pl.piomin.services.api.repository.PersonRepository;
import pl.piomin.services.api.repository.ReminderRepository;
import pl.piomin.services.api.tenancy.TenantContextHolder;

import java.util.List;
import java.util.NoSuchElementException;
import java.util.Objects;

@Service
@Transactional(readOnly = true)
public class ReminderService {

    private final ReminderRepository repository;
    private final PersonRepository personRepository;

    public ReminderService(ReminderRepository repository, PersonRepository personRepository) {
        this.repository = repository;
        this.personRepository = personRepository;
    }

    public List<Reminder> findAll(String ownerSubject) {
        Tenant tenant = TenantContextHolder.getCurrentOrThrow();
        return repository.findAllByTenantIdAndOwnerSubject(tenant.getId(), ownerSubject);
    }

    public Page<Reminder> findAll(String ownerSubject, Pageable pageable) {
        Tenant tenant = TenantContextHolder.getCurrentOrThrow();
        return repository.findAllByTenantIdAndOwnerSubject(tenant.getId(), ownerSubject, pageable);
    }

    public Reminder findById(String ownerSubject, Long id) {
        Tenant tenant = TenantContextHolder.getCurrentOrThrow();
        return repository.findByIdAndTenantIdAndOwnerSubject(id, tenant.getId(), ownerSubject)
            .orElseThrow(() -> new NoSuchElementException("Reminder not found: " + id));
    }

    public List<Reminder> findByPersonId(String ownerSubject, Long personId) {
        Tenant tenant = TenantContextHolder.getCurrentOrThrow();
        if (!personRepository.existsByIdAndTenantIdAndOwnerSubject(personId, tenant.getId(), ownerSubject)) {
            throw new NoSuchElementException("Person not found: " + personId);
        }
        return repository.findByPersonIdAndTenantIdAndOwnerSubject(personId, tenant.getId(), ownerSubject);
    }

    public Page<Reminder> findByPersonId(String ownerSubject, Long personId, Pageable pageable) {
        Tenant tenant = TenantContextHolder.getCurrentOrThrow();
        if (!personRepository.existsByIdAndTenantIdAndOwnerSubject(personId, tenant.getId(), ownerSubject)) {
            throw new NoSuchElementException("Person not found: " + personId);
        }
        return repository.findByPersonIdAndTenantIdAndOwnerSubject(personId, tenant.getId(), ownerSubject, pageable);
    }

    @Transactional
    public Reminder create(String ownerSubject, ReminderCreateRequest request) {
        Tenant tenant = TenantContextHolder.getCurrentOrThrow();
        Person person = personRepository.findByIdAndTenantIdAndOwnerSubject(request.personId(), tenant.getId(), ownerSubject)
            .orElseThrow(() -> new NoSuchElementException("Person not found: " + request.personId()));
        Reminder reminder = new Reminder(
            tenant, ownerSubject, request.title(), request.description(), request.remindAt(), person);
        if (request.priority() != null) {
            reminder.changePriority(request.priority());
        }
        return repository.save(reminder);
    }

    @Transactional
    public Reminder update(String ownerSubject, Long id, ReminderUpdateRequest request) {
        Reminder existing = findById(ownerSubject, id);

        existing.updateDetails(request.title(), request.description());

        if (!Objects.equals(request.remindAt(), existing.getRemindAt())) {
            existing.reschedule(request.remindAt());
        }
        if (request.priority() != null && request.priority() != existing.getPriority()) {
            existing.changePriority(request.priority());
        }
        if (request.status() != null && request.status() != existing.getStatus()) {
            applyStatusTransition(existing, request.status());
        }
        return repository.save(existing);
    }

    @Transactional
    public void delete(String ownerSubject, Long id) {
        findById(ownerSubject, id);
        repository.deleteById(id);
    }

    private void applyStatusTransition(Reminder existing, ReminderStatus target) {
        switch (target) {
            case COMPLETED -> existing.markCompleted();
            case CANCELLED -> existing.cancel();
            case PENDING -> throw new IllegalStateException(
                "Cannot revert a reminder to PENDING from " + existing.getStatus());
        }
    }
}
