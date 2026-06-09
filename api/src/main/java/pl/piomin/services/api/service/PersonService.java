package pl.piomin.services.api.service;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pl.piomin.services.api.dto.PersonBatchResult;
import pl.piomin.services.api.dto.PersonRequest;
import pl.piomin.services.api.dto.PersonResponse;
import pl.piomin.services.api.entity.Person;
import pl.piomin.services.api.entity.Tenant;
import pl.piomin.services.api.repository.PersonRepository;
import pl.piomin.services.api.repository.ReminderRepository;
import pl.piomin.services.api.tenancy.TenantContextHolder;

import jakarta.validation.ConstraintViolationException;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.NoSuchElementException;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class PersonService {

    private final PersonRepository repository;
    private final ReminderRepository reminderRepository;

    public PersonService(PersonRepository repository, ReminderRepository reminderRepository) {
        this.repository = repository;
        this.reminderRepository = reminderRepository;
    }

    public Page<Person> findAll(String ownerSubject, Pageable pageable) {
        Tenant tenant = TenantContextHolder.getCurrentOrThrow();
        return repository.findAllByTenantIdAndOwnerSubject(tenant.getId(), ownerSubject, pageable);
    }

    public Person findById(String ownerSubject, Long id) {
        Tenant tenant = TenantContextHolder.getCurrentOrThrow();
        return repository.findByIdAndTenantIdAndOwnerSubject(id, tenant.getId(), ownerSubject)
            .orElseThrow(() -> new NoSuchElementException("Person not found: " + id));
    }

    @Transactional
    public Person create(String ownerSubject, PersonRequest request) {
        Tenant tenant = TenantContextHolder.getCurrentOrThrow();
        Person person = new Person(tenant, ownerSubject, request.firstName(), request.lastName(), request.email());
        person.updateContactDetails(request.phone(), request.birthDate(), request.gender());
        if (request.hasAddress()) {
            person.updateAddress(request.street(), request.city(), request.country(), request.zipCode());
        }
        return repository.save(person);
    }

    @Transactional
    public Person update(String ownerSubject, Long id, PersonRequest request) {
        Person existing = findById(ownerSubject, id);
        if (!request.email().equals(existing.getEmail())) {
            existing.changeEmail(request.email());
        }
        existing.updateContactDetails(request.phone(), request.birthDate(), request.gender());
        if (request.hasAddress()) {
            existing.updateAddress(request.street(), request.city(), request.country(), request.zipCode());
        }
        // Dirty checking by JPA — no explicit save() needed for managed entities
        return existing;
    }

    @Transactional
    public void delete(String ownerSubject, Long id) {
        Person person = findById(ownerSubject, id);
        long reminderCount = reminderRepository.countByPersonIdAndTenantIdAndOwnerSubject(
            person.getId(), person.getTenant().getId(), ownerSubject);
        if (reminderCount > 0) {
            throw new IllegalStateException(
                "Cannot delete person: " + reminderCount + " reminder(s) still reference it. Delete reminders first.");
        }
        repository.deleteByIdAndTenantIdAndOwnerSubject(id, person.getTenant().getId(), ownerSubject);
    }

    @Transactional
    public PersonBatchResult batchImport(String ownerSubject, List<PersonRequest> requests) {
        List<PersonResponse> imported = new ArrayList<>();
        List<PersonBatchResult.DuplicateEntry> duplicates = new ArrayList<>();
        List<PersonBatchResult.InvalidEntry> invalid = new ArrayList<>();

        for (int i = 0; i < requests.size(); i++) {
            PersonRequest req = requests.get(i);
            try {
                PersonResponse created = PersonResponse.from(create(ownerSubject, req));
                imported.add(created);
            } catch (DataIntegrityViolationException e) {
                // Duplicate email
                duplicates.add(new PersonBatchResult.DuplicateEntry(i, req.email()));
            } catch (ConstraintViolationException e) {
                // Validation error
                Map<String, String> errors = e.getConstraintViolations()
                    .stream()
                    .collect(Collectors.toMap(
                        v -> v.getPropertyPath().toString(),
                        v -> v.getMessage()
                    ));
                invalid.add(new PersonBatchResult.InvalidEntry(i, errors));
            }
        }
        return new PersonBatchResult(imported, duplicates, invalid);
    }
}
