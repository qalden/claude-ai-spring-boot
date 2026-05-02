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
import pl.piomin.services.api.dto.ReminderCreateRequest;
import pl.piomin.services.api.dto.ReminderUpdateRequest;
import pl.piomin.services.api.entity.Person;
import pl.piomin.services.api.entity.Reminder;
import pl.piomin.services.api.entity.ReminderPriority;
import pl.piomin.services.api.entity.ReminderStatus;
import pl.piomin.services.api.entity.Tenant;
import pl.piomin.services.api.repository.PersonRepository;
import pl.piomin.services.api.repository.ReminderRepository;
import pl.piomin.services.api.tenancy.TenantContextHolder;
import pl.piomin.services.api.tenancy.TenantTestSupport;

import java.time.LocalDateTime;
import java.util.List;
import java.util.NoSuchElementException;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ReminderServiceTest {

    private static final String OWNER = "u1";
    private static final String OTHER_OWNER = "u2";
    private static final long TENANT_ID = 1L;

    @Mock
    private ReminderRepository repository;

    @Mock
    private PersonRepository personRepository;

    @InjectMocks
    private ReminderService service;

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

    private ReminderCreateRequest createRequest(Long personId) {
        return new ReminderCreateRequest("t", null, LocalDateTime.now().plusDays(1), null, personId);
    }

    private ReminderUpdateRequest updateRequest(LocalDateTime remindAt, ReminderStatus status) {
        return new ReminderUpdateRequest("new title", null, remindAt, null, status);
    }

    @Test
    void findAll_returnsOnlyOwnersReminders() {
        Person person = new Person(tenant, OWNER, "A", "B", "a@b.com");
        when(repository.findAllByTenantIdAndOwnerSubject(TENANT_ID, OWNER)).thenReturn(List.of(
            new Reminder(tenant, OWNER, "a", LocalDateTime.now().plusDays(1), person),
            new Reminder(tenant, OWNER, "b", LocalDateTime.now().plusDays(2), person)));
        assertThat(service.findAll(OWNER)).hasSize(2);
    }

    @Test
    void findAll_pageable_returnsScopedPage() {
        Person person = new Person(tenant, OWNER, "A", "B", "a@b.com");
        Pageable pageable = PageRequest.of(0, 10);
        Page<Reminder> mockPage = new PageImpl<>(
            List.of(new Reminder(tenant, OWNER, "a", LocalDateTime.now().plusDays(1), person)), pageable, 1);
        when(repository.findAllByTenantIdAndOwnerSubject(TENANT_ID, OWNER, pageable)).thenReturn(mockPage);

        Page<Reminder> result = service.findAll(OWNER, pageable);

        assertThat(result.getTotalElements()).isEqualTo(1);
    }

    @Test
    void findAll_pageable_beyondBounds_returnsEmptyPage() {
        Pageable pageable = PageRequest.of(99, 10);
        Page<Reminder> emptyPage = new PageImpl<>(List.of(), pageable, 0);
        when(repository.findAllByTenantIdAndOwnerSubject(TENANT_ID, OWNER, pageable)).thenReturn(emptyPage);

        assertThat(service.findAll(OWNER, pageable).getContent()).isEmpty();
    }

    @Test
    void findById_correctOwner_returnsReminder() {
        Person person = new Person(tenant, OWNER, "A", "B", "a@b.com");
        Reminder r = new Reminder(tenant, OWNER, "t", LocalDateTime.now().plusDays(1), person);
        when(repository.findByIdAndTenantIdAndOwnerSubject(1L, TENANT_ID, OWNER)).thenReturn(Optional.of(r));

        assertThat(service.findById(OWNER, 1L)).isSameAs(r);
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
    void findByPersonId_existingPersonOwnedByCaller_returnsReminders() {
        Person person = new Person(tenant, OWNER, "A", "B", "a@b.com");
        when(personRepository.existsByIdAndTenantIdAndOwnerSubject(1L, TENANT_ID, OWNER)).thenReturn(true);
        when(repository.findByPersonIdAndTenantIdAndOwnerSubject(1L, TENANT_ID, OWNER)).thenReturn(
            List.of(new Reminder(tenant, OWNER, "t", LocalDateTime.now().plusDays(1), person)));

        assertThat(service.findByPersonId(OWNER, 1L)).hasSize(1);
    }

    @Test
    void findByPersonId_personNotOwnedByCaller_throwsNoSuchElementException() {
        when(personRepository.existsByIdAndTenantIdAndOwnerSubject(1L, TENANT_ID, OTHER_OWNER)).thenReturn(false);

        assertThrows(NoSuchElementException.class, () -> service.findByPersonId(OTHER_OWNER, 1L));
        verify(repository, never()).findByPersonIdAndTenantIdAndOwnerSubject(any(), any(), any());
    }

    @Test
    void findByPersonId_nonExistentPerson_throwsNoSuchElementException() {
        when(personRepository.existsByIdAndTenantIdAndOwnerSubject(99L, TENANT_ID, OWNER)).thenReturn(false);

        assertThrows(NoSuchElementException.class, () -> service.findByPersonId(OWNER, 99L));
    }

    @Test
    void findByPersonId_pageable_returnsScopedPage() {
        Person person = new Person(tenant, OWNER, "A", "B", "a@b.com");
        Pageable pageable = PageRequest.of(0, 10);
        Page<Reminder> mockPage = new PageImpl<>(
            List.of(new Reminder(tenant, OWNER, "t", LocalDateTime.now().plusDays(1), person)), pageable, 1);
        when(personRepository.existsByIdAndTenantIdAndOwnerSubject(1L, TENANT_ID, OWNER)).thenReturn(true);
        when(repository.findByPersonIdAndTenantIdAndOwnerSubject(1L, TENANT_ID, OWNER, pageable)).thenReturn(mockPage);

        Page<Reminder> result = service.findByPersonId(OWNER, 1L, pageable);

        assertThat(result.getTotalElements()).isEqualTo(1);
    }

    @Test
    void findByPersonId_pageable_personNotOwned_throwsNoSuchElementException() {
        when(personRepository.existsByIdAndTenantIdAndOwnerSubject(1L, TENANT_ID, OTHER_OWNER)).thenReturn(false);

        assertThrows(NoSuchElementException.class,
            () -> service.findByPersonId(OTHER_OWNER, 1L, PageRequest.of(0, 10)));
        verify(repository, never()).findByPersonIdAndTenantIdAndOwnerSubject(any(), any(), any(), any());
    }

    @Test
    void create_personOwnedByCaller_savesReminderOwnedByCaller() {
        Person attached = new Person(tenant, OWNER, "Jane", "Doe", "jane@example.com");
        when(personRepository.findByIdAndTenantIdAndOwnerSubject(1L, TENANT_ID, OWNER)).thenReturn(Optional.of(attached));
        when(repository.save(any(Reminder.class))).thenAnswer(inv -> inv.getArgument(0));

        Reminder result = service.create(OWNER, createRequest(1L));

        assertThat(result.getOwnerSubject()).isEqualTo(OWNER);
        assertThat(result.getPerson()).isSameAs(attached);
    }

    @Test
    void create_personOwnedByDifferentUser_throwsNoSuchElementException() {
        when(personRepository.findByIdAndTenantIdAndOwnerSubject(1L, TENANT_ID, OTHER_OWNER)).thenReturn(Optional.empty());

        assertThrows(NoSuchElementException.class,
            () -> service.create(OTHER_OWNER, createRequest(1L)));
        verify(repository, never()).save(any());
    }

    @Test
    void create_nonExistentPerson_throwsNoSuchElementException() {
        when(personRepository.findByIdAndTenantIdAndOwnerSubject(99L, TENANT_ID, OWNER)).thenReturn(Optional.empty());

        assertThrows(NoSuchElementException.class,
            () -> service.create(OWNER, createRequest(99L)));
    }

    @Test
    void create_appliesPriorityWhenProvided() {
        Person attached = new Person(tenant, OWNER, "Jane", "Doe", "jane@example.com");
        when(personRepository.findByIdAndTenantIdAndOwnerSubject(1L, TENANT_ID, OWNER)).thenReturn(Optional.of(attached));
        when(repository.save(any(Reminder.class))).thenAnswer(inv -> inv.getArgument(0));

        ReminderCreateRequest req = new ReminderCreateRequest(
            "t", "desc", LocalDateTime.now().plusDays(1), ReminderPriority.HIGH, 1L);
        Reminder result = service.create(OWNER, req);

        assertThat(result.getPriority()).isEqualTo(ReminderPriority.HIGH);
        assertThat(result.getStatus()).isEqualTo(ReminderStatus.PENDING);
    }

    @Test
    void update_correctOwner_mutatesLoadedEntityAndPreservesIt() {
        Person owner = new Person(tenant, OWNER, "A", "B", "a@b.com");
        LocalDateTime original = LocalDateTime.of(2030, 6, 1, 9, 0);
        Reminder existing = new Reminder(tenant, OWNER, "Original", original, owner);
        when(repository.findByIdAndTenantIdAndOwnerSubject(1L, TENANT_ID, OWNER)).thenReturn(Optional.of(existing));
        when(repository.save(any(Reminder.class))).thenAnswer(inv -> inv.getArgument(0));

        Reminder result = service.update(OWNER, 1L, updateRequest(original, null));

        assertThat(result).isSameAs(existing);
        assertThat(result.getTitle()).isEqualTo("new title");
    }

    @Test
    void update_wrongOwner_throwsAndDoesNotSave() {
        when(repository.findByIdAndTenantIdAndOwnerSubject(1L, TENANT_ID, OTHER_OWNER)).thenReturn(Optional.empty());

        assertThrows(NoSuchElementException.class,
            () -> service.update(OTHER_OWNER, 1L, updateRequest(LocalDateTime.now().plusDays(1), null)));
        verify(repository, never()).save(any());
    }

    @Test
    void update_nonExistentId_throwsNoSuchElementException() {
        when(repository.findByIdAndTenantIdAndOwnerSubject(99L, TENANT_ID, OWNER)).thenReturn(Optional.empty());

        assertThrows(NoSuchElementException.class,
            () -> service.update(OWNER, 99L, updateRequest(LocalDateTime.now().plusDays(1), null)));
    }

    @Test
    void update_rescheduleOnCompletedReminder_throwsIllegalStateException() {
        Person owner = new Person(tenant, OWNER, "A", "B", "a@b.com");
        LocalDateTime original = LocalDateTime.of(2030, 6, 1, 9, 0);
        Reminder existing = new Reminder(tenant, OWNER, "Title", original, owner);
        existing.markCompleted();
        when(repository.findByIdAndTenantIdAndOwnerSubject(1L, TENANT_ID, OWNER)).thenReturn(Optional.of(existing));

        assertThrows(IllegalStateException.class,
            () -> service.update(OWNER, 1L, updateRequest(LocalDateTime.of(2030, 7, 1, 9, 0), null)));
    }

    @Test
    void update_statusChangeRoutedThroughBehaviorMethods() {
        Person owner = new Person(tenant, OWNER, "A", "B", "a@b.com");
        LocalDateTime original = LocalDateTime.of(2030, 6, 1, 9, 0);
        Reminder existing = new Reminder(tenant, OWNER, "Title", original, owner);
        existing.cancel();
        when(repository.findByIdAndTenantIdAndOwnerSubject(1L, TENANT_ID, OWNER)).thenReturn(Optional.of(existing));

        assertThrows(IllegalStateException.class,
            () -> service.update(OWNER, 1L, updateRequest(original, ReminderStatus.COMPLETED)));
    }

    @Test
    void delete_correctOwner_callsDeleteById() {
        Person owner = new Person(tenant, OWNER, "A", "B", "a@b.com");
        Reminder r = new Reminder(tenant, OWNER, "t", LocalDateTime.now().plusDays(1), owner);
        when(repository.findByIdAndTenantIdAndOwnerSubject(1L, TENANT_ID, OWNER)).thenReturn(Optional.of(r));

        service.delete(OWNER, 1L);

        verify(repository).deleteById(1L);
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
}
