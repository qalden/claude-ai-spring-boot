package pl.piomin.services.api.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import pl.piomin.services.api.entity.Person;

public interface PersonRepository extends JpaRepository<Person, Long> {}
