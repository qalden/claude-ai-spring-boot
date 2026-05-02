package pl.piomin.services.api.service;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pl.piomin.services.api.dto.PersonRequest;
import pl.piomin.services.api.entity.Person;
import pl.piomin.services.api.entity.Tenant;
import pl.piomin.services.api.repository.PersonRepository;
import pl.piomin.services.api.tenancy.TenantContextHolder;

import java.util.List;
import java.util.NoSuchElementException;

@Service
@Transactional(readOnly = true)
public class PersonService {

    private final PersonRepository repository;

    public PersonService(PersonRepository repository) {
        this.repository = repository;
    }

    public List<Person> findAll(String ownerSubject) {
        Tenant tenant = TenantContextHolder.getCurrentOrThrow();
        return repository.findAllByTenantIdAndOwnerSubject(tenant.getId(), ownerSubject);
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
        return repository.save(existing);
    }

    @Transactional
    public void delete(String ownerSubject, Long id) {
        findById(ownerSubject, id);
        repository.deleteById(id);
    }
}
