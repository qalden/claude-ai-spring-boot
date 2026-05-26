package pl.piomin.services.api.service;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import pl.piomin.services.api.dto.PersonRequest;
import pl.piomin.services.api.entity.Person;
import pl.piomin.services.api.entity.Tenant;
import pl.piomin.services.api.repository.PersonRepository;
import pl.piomin.services.api.repository.ReminderRepository;
import pl.piomin.services.api.tenancy.TenantContextHolder;
import pl.piomin.services.api.tenancy.TenantTestSupport;

import java.util.List;
import java.util.NoSuchElementException;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class PersonServiceTest {

    private static final String OWNER = "u1";
    private static final String OTHER_OWNER = "u2";
    private static final long TENANT_ID = 1L;

    @Mock
    private PersonRepository repository;

    @Mock
    private ReminderRepository reminderRepository;

    @InjectMocks
    private PersonService service;

    private Tenant tenant;

    @BeforeEach
    void setUpTenant() {
        tenant = TenantTestSupport.transientTenantWithId(TENANT_ID);
        TenantContextHolder.setCurrent(tenant);
    }

    @AfterEach
    void clearTenant() {
        TenantContextHolder.clear();
    }

    private PersonRequest sampleRequest(String email) {
        return new PersonRequest("Jane", "Smith", email, null, null, null, null, null, null, null);
    }

    @Test
    void findAll_pageable_returnsScopedPage() {
        Pageable pageable = PageRequest.of(0, 10);
        Page<Person> mockPage = new PageImpl<>(
            List.of(new Person(tenant, OWNER, "A", "B", "a@b.com")), pageable, 1);
        when(repository.findAllByTenantIdAndOwnerSubject(TENANT_ID, OWNER, pageable)).thenReturn(mockPage);

        Page<Person> result = service.findAll(OWNER, pageable);

        assertThat(result.getTotalElements()).isEqualTo(1);
        assertThat(result.getContent()).hasSize(1);
    }

    @Test
    void findAll_pageable_beyondBounds_returnsEmptyPage() {
        Pageable pageable = PageRequest.of(99, 10);
        Page<Person> emptyPage = new PageImpl<>(List.of(), pageable, 0);
        when(repository.findAllByTenantIdAndOwnerSubject(TENANT_ID, OWNER, pageable)).thenReturn(emptyPage);

        Page<Person> result = service.findAll(OWNER, pageable);

        assertThat(result.getContent()).isEmpty();
        assertThat(result.getTotalElements()).isZero();
    }

    @Test
    void findById_correctOwner_returnsPerson() {
        Person p = new Person(tenant, OWNER, "John", "Doe", "john1@example.com");
        when(repository.findByIdAndTenantIdAndOwnerSubject(1L, TENANT_ID, OWNER)).thenReturn(Optional.of(p));

        assertThat(service.findById(OWNER, 1L)).isSameAs(p);
    }

    @Test
    void findById_wrongOwner_throwsNoSuchElementException() {
        when(repository.findByIdAndTenantIdAndOwnerSubject(1L, TENANT_ID, OTHER_OWNER)).thenReturn(Optional.empty());

        assertThrows(NoSuchElementException.class, () -> service.findById(OTHER_OWNER, 1L));
    }

    @Test
    void findById_nonExistentId_throwsNoSuchElementException() {
        when(repository.findByIdAndTenantIdAndOwnerSubject(99L, TENANT_ID, OWNER)).thenReturn(Optional.empty());

        assertThrows(NoSuchElementException.class, () -> service.findById(OWNER, 99L));
    }

    @Test
    void create_savesPersonOwnedByCallingSubject() {
        when(repository.save(any(Person.class))).thenAnswer(inv -> inv.getArgument(0));

        Person result = service.create(OWNER, sampleRequest("jane@example.com"));

        assertThat(result.getOwnerSubject()).isEqualTo(OWNER);
        assertThat(result.getEmail()).isEqualTo("jane@example.com");
        verify(repository).save(any(Person.class));
    }

    @Test
    void create_constructsFreshEntity_idIsNull() {
        when(repository.save(any(Person.class))).thenAnswer(inv -> inv.getArgument(0));

        Person result = service.create(OWNER, sampleRequest("jane2@example.com"));

        assertThat(result.getId()).isNull();
        assertThat(result.getCreatedAt()).isNull();
        assertThat(result.getUpdatedAt()).isNull();
    }

    @Test
    void update_correctOwner_updatesEmailAndReturnsExistingEntity() {
        Person existing = new Person(tenant, OWNER, "John", "Doe", "old@example.com");
        when(repository.findByIdAndTenantIdAndOwnerSubject(1L, TENANT_ID, OWNER)).thenReturn(Optional.of(existing));

        Person result = service.update(OWNER, 1L, sampleRequest("new@example.com"));

        assertThat(result).isSameAs(existing);
        assertThat(result.getEmail()).isEqualTo("new@example.com");
        // Dirty checking handles persistence — no explicit save should occur
        verify(repository, never()).save(any());
    }

    @Test
    void update_wrongOwner_throwsNoSuchElementException() {
        when(repository.findByIdAndTenantIdAndOwnerSubject(1L, TENANT_ID, OTHER_OWNER)).thenReturn(Optional.empty());

        assertThrows(NoSuchElementException.class,
            () -> service.update(OTHER_OWNER, 1L, sampleRequest("hijack@example.com")));
        verify(repository, never()).save(any());
    }

    @Test
    void update_nonExistentId_throwsNoSuchElementException() {
        when(repository.findByIdAndTenantIdAndOwnerSubject(99L, TENANT_ID, OWNER)).thenReturn(Optional.empty());

        assertThrows(NoSuchElementException.class,
            () -> service.update(OWNER, 99L, sampleRequest("new@example.com")));
    }

    @Test
    void delete_correctOwner_callsDeleteByIdAndTenantIdAndOwnerSubject() {
        Person p = new Person(tenant, OWNER, "A", "B", "a@b.com");
        when(repository.findByIdAndTenantIdAndOwnerSubject(1L, TENANT_ID, OWNER)).thenReturn(Optional.of(p));

        service.delete(OWNER, 1L);

        verify(repository).deleteByIdAndTenantIdAndOwnerSubject(1L, TENANT_ID, OWNER);
    }

    @Test
    void delete_wrongOwner_throwsAndDoesNotDelete() {
        when(repository.findByIdAndTenantIdAndOwnerSubject(1L, TENANT_ID, OTHER_OWNER)).thenReturn(Optional.empty());

        assertThrows(NoSuchElementException.class, () -> service.delete(OTHER_OWNER, 1L));
        verify(repository, never()).deleteById(any());
    }

    @Test
    void delete_nonExistentId_throwsNoSuchElementException() {
        when(repository.findByIdAndTenantIdAndOwnerSubject(99L, TENANT_ID, OWNER)).thenReturn(Optional.empty());

        assertThrows(NoSuchElementException.class, () -> service.delete(OWNER, 99L));
    }

    @Test
    void delete_personHasReminders_throwsAndDoesNotDelete() {
        Person p = new Person(tenant, OWNER, "A", "B", "a@b.com");
        when(repository.findByIdAndTenantIdAndOwnerSubject(1L, TENANT_ID, OWNER)).thenReturn(Optional.of(p));
        when(reminderRepository.countByPersonIdAndTenantIdAndOwnerSubject(p.getId(), TENANT_ID, OWNER)).thenReturn(3L);

        IllegalStateException ex = assertThrows(IllegalStateException.class, () -> service.delete(OWNER, 1L));
        assertThat(ex.getMessage()).contains("3 reminder(s)");
        verify(repository, never()).deleteById(any());
    }

    @Test
    void delete_personHasNoReminders_deletesPerson() {
        Person p = new Person(tenant, OWNER, "A", "B", "a@b.com");
        when(repository.findByIdAndTenantIdAndOwnerSubject(1L, TENANT_ID, OWNER)).thenReturn(Optional.of(p));
        when(reminderRepository.countByPersonIdAndTenantIdAndOwnerSubject(p.getId(), TENANT_ID, OWNER)).thenReturn(0L);

        service.delete(OWNER, 1L);

        verify(repository).deleteByIdAndTenantIdAndOwnerSubject(1L, TENANT_ID, OWNER);
    }

    @Test
    void delete_otherUserRemindersDoNotBlockDelete() {
        // H1 fix: only the caller's own reminders should block deletion.
        // Reminders owned by another user must not prevent the caller from deleting their own person.
        Person p = new Person(tenant, OWNER, "A", "B", "a@b.com");
        when(repository.findByIdAndTenantIdAndOwnerSubject(1L, TENANT_ID, OWNER)).thenReturn(Optional.of(p));
        // Caller's own reminder count is 0 — other owners are not consulted
        when(reminderRepository.countByPersonIdAndTenantIdAndOwnerSubject(p.getId(), TENANT_ID, OWNER)).thenReturn(0L);

        service.delete(OWNER, 1L);

        verify(repository).deleteByIdAndTenantIdAndOwnerSubject(1L, TENANT_ID, OWNER);
        // Verify it used the owner-scoped query, not an owner-agnostic one
        verify(reminderRepository).countByPersonIdAndTenantIdAndOwnerSubject(p.getId(), TENANT_ID, OWNER);
    }
}
