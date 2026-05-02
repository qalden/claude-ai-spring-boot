package pl.piomin.services.api.service;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import pl.piomin.services.api.dto.PersonRequest;
import pl.piomin.services.api.entity.Person;
import pl.piomin.services.api.repository.PersonRepository;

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

    @Mock
    private PersonRepository repository;

    @InjectMocks
    private PersonService service;

    private PersonRequest sampleRequest(String email) {
        return new PersonRequest("Jane", "Smith", email, null, null, null, null, null, null, null);
    }

    @Test
    void findAll_returnsOnlyOwnersPersons() {
        when(repository.findAllByOwnerSubject(OWNER)).thenReturn(List.of(
            new Person(OWNER, "A", "B", "a@b.com"),
            new Person(OWNER, "C", "D", "c@d.com")));
        assertThat(service.findAll(OWNER)).hasSize(2);
    }

    @Test
    void findById_correctOwner_returnsPerson() {
        Person p = new Person(OWNER, "John", "Doe", "john1@example.com");
        when(repository.findByIdAndOwnerSubject(1L, OWNER)).thenReturn(Optional.of(p));

        assertThat(service.findById(OWNER, 1L)).isSameAs(p);
    }

    @Test
    void findById_wrongOwner_throwsNoSuchElementException() {
        when(repository.findByIdAndOwnerSubject(1L, OTHER_OWNER)).thenReturn(Optional.empty());

        assertThrows(NoSuchElementException.class, () -> service.findById(OTHER_OWNER, 1L));
    }

    @Test
    void findById_nonExistentId_throwsNoSuchElementException() {
        when(repository.findByIdAndOwnerSubject(99L, OWNER)).thenReturn(Optional.empty());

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
        Person existing = new Person(OWNER, "John", "Doe", "old@example.com");
        when(repository.findByIdAndOwnerSubject(1L, OWNER)).thenReturn(Optional.of(existing));
        when(repository.save(any(Person.class))).thenAnswer(inv -> inv.getArgument(0));

        Person result = service.update(OWNER, 1L, sampleRequest("new@example.com"));

        assertThat(result).isSameAs(existing);
        assertThat(result.getEmail()).isEqualTo("new@example.com");
    }

    @Test
    void update_wrongOwner_throwsNoSuchElementException() {
        when(repository.findByIdAndOwnerSubject(1L, OTHER_OWNER)).thenReturn(Optional.empty());

        assertThrows(NoSuchElementException.class,
            () -> service.update(OTHER_OWNER, 1L, sampleRequest("hijack@example.com")));
        verify(repository, never()).save(any());
    }

    @Test
    void update_nonExistentId_throwsNoSuchElementException() {
        when(repository.findByIdAndOwnerSubject(99L, OWNER)).thenReturn(Optional.empty());

        assertThrows(NoSuchElementException.class,
            () -> service.update(OWNER, 99L, sampleRequest("new@example.com")));
    }

    @Test
    void delete_correctOwner_callsDeleteById() {
        Person p = new Person(OWNER, "A", "B", "a@b.com");
        when(repository.findByIdAndOwnerSubject(1L, OWNER)).thenReturn(Optional.of(p));

        service.delete(OWNER, 1L);

        verify(repository).deleteById(1L);
    }

    @Test
    void delete_wrongOwner_throwsAndDoesNotDelete() {
        when(repository.findByIdAndOwnerSubject(1L, OTHER_OWNER)).thenReturn(Optional.empty());

        assertThrows(NoSuchElementException.class, () -> service.delete(OTHER_OWNER, 1L));
        verify(repository, never()).deleteById(any());
    }

    @Test
    void delete_nonExistentId_throwsNoSuchElementException() {
        when(repository.findByIdAndOwnerSubject(99L, OWNER)).thenReturn(Optional.empty());

        assertThrows(NoSuchElementException.class, () -> service.delete(OWNER, 99L));
    }
}
