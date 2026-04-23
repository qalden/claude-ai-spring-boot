package pl.piomin.services.api.service;

import org.springframework.stereotype.Service;
import pl.piomin.services.api.entity.Person;
import pl.piomin.services.api.repository.PersonRepository;

import java.util.List;
import java.util.NoSuchElementException;

@Service
public class PersonService {

    private final PersonRepository repository;

    public PersonService(PersonRepository repository) {
        this.repository = repository;
    }

    public List<Person> findAll() {
        return repository.findAll();
    }

    public Person findById(Long id) {
        return repository.findById(id)
            .orElseThrow(() -> new NoSuchElementException("Person not found: " + id));
    }

    public Person create(Person person) {
        return repository.save(person);
    }

    public Person update(Long id, Person person) {
        findById(id);
        person.setId(id);
        return repository.save(person);
    }

    public void delete(Long id) {
        findById(id);
        repository.deleteById(id);
    }
}
