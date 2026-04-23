package pl.piomin.services.api.service;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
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

    @Mock
    private PersonRepository repository;

    @InjectMocks
    private PersonService service;

    @Test
    void findAll_returnsAllPersons() {
        when(repository.findAll()).thenReturn(List.of(new Person(), new Person()));
        assertThat(service.findAll()).hasSize(2);
    }

    @Test
    void findById_existingId_returnsPerson() {
        Person p = new Person();
        p.setId(1L);
        when(repository.findById(1L)).thenReturn(Optional.of(p));

        assertThat(service.findById(1L).getId()).isEqualTo(1L);
    }

    @Test
    void findById_nonExistentId_throwsNoSuchElementException() {
        when(repository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(NoSuchElementException.class, () -> service.findById(99L));
    }

    @Test
    void create_savesAndReturnsPerson() {
        Person p = new Person();
        p.setEmail("new@example.com");
        when(repository.save(p)).thenReturn(p);

        assertThat(service.create(p).getEmail()).isEqualTo("new@example.com");
    }

    @Test
    void update_existingId_setsIdAndReturnsSavedPerson() {
        Person existing = new Person();
        existing.setId(1L);
        Person incoming = new Person();
        incoming.setEmail("updated@example.com");
        when(repository.findById(1L)).thenReturn(Optional.of(existing));
        when(repository.save(any(Person.class))).thenAnswer(inv -> inv.getArgument(0));

        Person result = service.update(1L, incoming);

        assertThat(result.getId()).isEqualTo(1L);
        assertThat(result.getEmail()).isEqualTo("updated@example.com");
    }

    @Test
    void update_nonExistentId_throwsNoSuchElementException() {
        when(repository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(NoSuchElementException.class, () -> service.update(99L, new Person()));
    }

    @Test
    void delete_existingId_callsDeleteById() {
        Person p = new Person();
        p.setId(1L);
        when(repository.findById(1L)).thenReturn(Optional.of(p));

        service.delete(1L);

        verify(repository).deleteById(1L);
    }

    @Test
    void delete_nonExistentId_throwsNoSuchElementException() {
        when(repository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(NoSuchElementException.class, () -> service.delete(99L));
    }
}
