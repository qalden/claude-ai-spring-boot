# Person API Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a multi-module Spring Boot REST API with Person CRUD endpoints protected by JWT/OAuth2 via Keycloak, backed by PostgreSQL, deployable locally on Kubernetes via Skaffold.

**Architecture:** Two Maven modules — `security` (OAuth2 resource server config library) and `api` (Spring Boot application with Person domain). Keycloak issues JWTs; the `api` module validates them via Spring Security's OAuth2 resource server. All infrastructure (PostgreSQL, Keycloak, API) runs on Minikube via Skaffold with `jib` builder.

**Tech Stack:** Java 21, Spring Boot 3.4.4, Spring Security OAuth2 Resource Server, Spring Data JPA, PostgreSQL 16, Keycloak 24, Skaffold v4, JUnit 5, Mockito, H2 (tests), Docker Compose, CircleCI

---

## File Map

| File | Action | Responsibility |
|------|--------|---------------|
| `pom.xml` | Modify | Parent aggregator with Spring Boot 3.4.4, Java 21, module declarations |
| `security/pom.xml` | Create | Security library POM (oauth2-resource-server dependency) |
| `security/src/main/java/pl/piomin/services/security/SecurityConfig.java` | Create | JWT resource server filter chain |
| `security/src/test/java/pl/piomin/services/security/TestApplication.java` | Create | Minimal Spring Boot app for security module tests |
| `security/src/test/java/pl/piomin/services/security/SecurityConfigTest.java` | Create | Verifies unauthenticated requests return 401 |
| `api/pom.xml` | Create | API module POM (depends on security, web, jpa, postgresql) |
| `api/src/main/java/pl/piomin/services/api/entity/Gender.java` | Create | MALE/FEMALE/OTHER enum |
| `api/src/main/java/pl/piomin/services/api/entity/Person.java` | Create | JPA entity with all fields + JPA auditing |
| `api/src/main/java/pl/piomin/services/api/repository/PersonRepository.java` | Create | JpaRepository for Person |
| `api/src/main/java/pl/piomin/services/api/service/PersonService.java` | Create | CRUD service, throws NoSuchElementException on not-found |
| `api/src/main/java/pl/piomin/services/api/controller/PersonController.java` | Create | REST controller mapping NoSuchElementException to 404 |
| `api/src/main/java/pl/piomin/services/api/PersonApplication.java` | Create | Main class with @EnableJpaAuditing and explicit component scan |
| `api/src/main/resources/application.yml` | Create | App config with env-var placeholders |
| `api/src/test/java/pl/piomin/services/api/repository/PersonRepositoryTest.java` | Create | @DataJpaTest — CRUD positive + uniqueness/not-found negative |
| `api/src/test/java/pl/piomin/services/api/service/PersonServiceTest.java` | Create | Pure unit tests with mocked repository |
| `api/src/test/java/pl/piomin/services/api/controller/PersonControllerTest.java` | Create | @WebMvcTest — all 5 endpoints × authenticated + unauthenticated |
| `keycloak/realm-export.json` | Create | Keycloak realm bootstrap: spring-boot realm, api-client, testuser |
| `docker-compose.yaml` | Create | PostgreSQL + Keycloak for local non-k8s dev |
| `k8s/secret.yaml` | Create | DB credentials secret |
| `k8s/configmap.yaml` | Create | DB URL + Keycloak issuer URI |
| `k8s/keycloak-realm-configmap.yaml` | Create | Realm JSON as ConfigMap for Keycloak import |
| `k8s/postgres-statefulset.yaml` | Create | PostgreSQL StatefulSet with PVC |
| `k8s/postgres-service.yaml` | Create | ClusterIP service for PostgreSQL |
| `k8s/keycloak-deployment.yaml` | Create | Keycloak deployment with realm ConfigMap mount |
| `k8s/keycloak-service.yaml` | Create | NodePort 30080 for Keycloak |
| `k8s/api-deployment.yaml` | Create | Spring Boot API deployment |
| `k8s/api-service.yaml` | Create | NodePort 30081 for API |
| `skaffold.yaml` | Create | Jib builder + kubectl deployer for Minikube |
| `.circleci/config.yml` | Create | Build and test pipeline with Maven cache |
| `README.md` | Modify | Usage docs for v1.0.1 |

---

### Task 1: Update Parent POM

**Files:**
- Modify: `pom.xml`

- [ ] **Step 1: Replace pom.xml with multi-module parent POM**

```xml
<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 http://maven.apache.org/xsd/maven-4.0.0.xsd">
    <modelVersion>4.0.0</modelVersion>

    <parent>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-parent</artifactId>
        <version>3.4.4</version>
        <relativePath/>
    </parent>

    <groupId>pl.piomin.services</groupId>
    <artifactId>claude-ai-spring-boot</artifactId>
    <version>1.0.1</version>
    <packaging>pom</packaging>

    <modules>
        <module>security</module>
        <module>api</module>
    </modules>

    <properties>
        <java.version>21</java.version>
    </properties>

    <dependencyManagement>
        <dependencies>
            <dependency>
                <groupId>pl.piomin.services</groupId>
                <artifactId>security</artifactId>
                <version>${project.version}</version>
            </dependency>
        </dependencies>
    </dependencyManagement>
</project>
```

- [ ] **Step 2: Verify POM is valid**

Run: `mvn validate`
Expected: `BUILD SUCCESS`

- [ ] **Step 3: Commit**

```bash
git add pom.xml
git commit -m "feat: configure multi-module parent POM with Spring Boot 3.4.4"
```

---

### Task 2: Create Security Module

**Files:**
- Create: `security/pom.xml`
- Create: `security/src/test/java/pl/piomin/services/security/TestApplication.java`
- Create: `security/src/test/java/pl/piomin/services/security/SecurityConfigTest.java`
- Create: `security/src/main/java/pl/piomin/services/security/SecurityConfig.java`

- [ ] **Step 1: Create security/pom.xml**

```xml
<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 http://maven.apache.org/xsd/maven-4.0.0.xsd">
    <modelVersion>4.0.0</modelVersion>

    <parent>
        <groupId>pl.piomin.services</groupId>
        <artifactId>claude-ai-spring-boot</artifactId>
        <version>1.0.1</version>
    </parent>

    <artifactId>security</artifactId>

    <dependencies>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-oauth2-resource-server</artifactId>
        </dependency>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-web</artifactId>
            <scope>test</scope>
        </dependency>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-test</artifactId>
            <scope>test</scope>
        </dependency>
        <dependency>
            <groupId>org.springframework.security</groupId>
            <artifactId>spring-security-test</artifactId>
            <scope>test</scope>
        </dependency>
    </dependencies>
</project>
```

- [ ] **Step 2: Write failing test — unauthenticated request returns 401**

Create `security/src/test/java/pl/piomin/services/security/TestApplication.java`:
```java
package pl.piomin.services.security;

import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
class TestApplication {}
```

Create `security/src/test/java/pl/piomin/services/security/SecurityConfigTest.java`:
```java
package pl.piomin.services.security;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(
    classes = TestApplication.class,
    webEnvironment = SpringBootTest.WebEnvironment.MOCK,
    properties = "spring.security.oauth2.resourceserver.jwt.jwk-set-uri=http://localhost/jwks"
)
@AutoConfigureMockMvc
class SecurityConfigTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void unauthenticatedRequest_returns401() throws Exception {
        mockMvc.perform(get("/any-path"))
            .andExpect(status().isUnauthorized());
    }
}
```

- [ ] **Step 3: Run test to verify it fails**

Run: `mvn test -pl security`
Expected: FAIL — compilation error (SecurityConfig not yet created)

- [ ] **Step 4: Create SecurityConfig**

Create `security/src/main/java/pl/piomin/services/security/SecurityConfig.java`:
```java
package pl.piomin.services.security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .csrf(AbstractHttpConfigurer::disable)
            .authorizeHttpRequests(auth -> auth.anyRequest().authenticated())
            .oauth2ResourceServer(oauth2 -> oauth2.jwt(Customizer.withDefaults()));
        return http.build();
    }
}
```

- [ ] **Step 5: Run test to verify it passes**

Run: `mvn test -pl security`
Expected: `BUILD SUCCESS`, 1 test passed

- [ ] **Step 6: Commit**

```bash
git add security/
git commit -m "feat: add security module with OAuth2 JWT resource server config"
```

---

### Task 3: Create API Module POM

**Files:**
- Create: `api/pom.xml`

- [ ] **Step 1: Create api/pom.xml**

```xml
<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 http://maven.apache.org/xsd/maven-4.0.0.xsd">
    <modelVersion>4.0.0</modelVersion>

    <parent>
        <groupId>pl.piomin.services</groupId>
        <artifactId>claude-ai-spring-boot</artifactId>
        <version>1.0.1</version>
    </parent>

    <artifactId>api</artifactId>

    <dependencies>
        <dependency>
            <groupId>pl.piomin.services</groupId>
            <artifactId>security</artifactId>
        </dependency>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-web</artifactId>
        </dependency>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-data-jpa</artifactId>
        </dependency>
        <dependency>
            <groupId>org.postgresql</groupId>
            <artifactId>postgresql</artifactId>
            <scope>runtime</scope>
        </dependency>
        <dependency>
            <groupId>com.h2database</groupId>
            <artifactId>h2</artifactId>
            <scope>test</scope>
        </dependency>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-test</artifactId>
            <scope>test</scope>
        </dependency>
        <dependency>
            <groupId>org.springframework.security</groupId>
            <artifactId>spring-security-test</artifactId>
            <scope>test</scope>
        </dependency>
    </dependencies>

    <build>
        <plugins>
            <plugin>
                <groupId>org.springframework.boot</groupId>
                <artifactId>spring-boot-maven-plugin</artifactId>
            </plugin>
        </plugins>
    </build>
</project>
```

- [ ] **Step 2: Verify POM is valid**

Run: `mvn validate`
Expected: `BUILD SUCCESS`

- [ ] **Step 3: Commit**

```bash
git add api/pom.xml
git commit -m "feat: add api module POM with web, jpa, postgresql, and security dependencies"
```

---

### Task 4: Create Person Entity and Repository

**Files:**
- Create: `api/src/test/java/pl/piomin/services/api/repository/PersonRepositoryTest.java`
- Create: `api/src/main/java/pl/piomin/services/api/entity/Gender.java`
- Create: `api/src/main/java/pl/piomin/services/api/entity/Person.java`
- Create: `api/src/main/java/pl/piomin/services/api/repository/PersonRepository.java`

- [ ] **Step 1: Write failing PersonRepositoryTest**

Create `api/src/test/java/pl/piomin/services/api/repository/PersonRepositoryTest.java`:
```java
package pl.piomin.services.api.repository;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.boot.test.autoconfigure.orm.jpa.TestEntityManager;
import org.springframework.context.annotation.Import;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;
import org.springframework.test.context.TestPropertySource;
import pl.piomin.services.api.entity.Gender;
import pl.piomin.services.api.entity.Person;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertThrows;

@DataJpaTest
@Import(PersonRepositoryTest.AuditConfig.class)
class PersonRepositoryTest {

    @EnableJpaAuditing
    static class AuditConfig {}

    @Autowired
    private PersonRepository repository;

    @Autowired
    private TestEntityManager entityManager;

    private Person buildPerson(String email) {
        Person p = new Person();
        p.setFirstName("John");
        p.setLastName("Doe");
        p.setEmail(email);
        p.setPhone("+1234567890");
        p.setBirthDate(LocalDate.of(1990, 1, 15));
        p.setGender(Gender.MALE);
        p.setStreet("123 Main St");
        p.setCity("Springfield");
        p.setCountry("US");
        p.setZipCode("12345");
        return p;
    }

    @Test
    void savePerson_thenFindById_returnsPerson() {
        Person saved = repository.save(buildPerson("john@example.com"));
        entityManager.flush();
        entityManager.clear();

        Optional<Person> found = repository.findById(saved.getId());

        assertThat(found).isPresent();
        assertThat(found.get().getEmail()).isEqualTo("john@example.com");
        assertThat(found.get().getCreatedAt()).isNotNull();
    }

    @Test
    void findAll_returnsAllSavedPersons() {
        repository.save(buildPerson("alice@example.com"));
        repository.save(buildPerson("bob@example.com"));

        List<Person> all = repository.findAll();

        assertThat(all).hasSize(2);
    }

    @Test
    void deleteById_removesPersonFromDatabase() {
        Person saved = repository.save(buildPerson("delete@example.com"));
        repository.deleteById(saved.getId());

        assertThat(repository.findById(saved.getId())).isEmpty();
    }

    @Test
    void findById_nonExistentId_returnsEmpty() {
        assertThat(repository.findById(999L)).isEmpty();
    }

    @Test
    void savePerson_duplicateEmail_throwsDataIntegrityViolationException() {
        repository.save(buildPerson("dup@example.com"));

        assertThrows(DataIntegrityViolationException.class,
            () -> repository.saveAndFlush(buildPerson("dup@example.com")));
    }
}
```

- [ ] **Step 2: Run test to verify it fails**

Run: `mvn test -pl api -Dtest=PersonRepositoryTest`
Expected: FAIL — `Person` class not found (compilation error)

- [ ] **Step 3: Create Gender enum**

Create `api/src/main/java/pl/piomin/services/api/entity/Gender.java`:
```java
package pl.piomin.services.api.entity;

public enum Gender {
    MALE, FEMALE, OTHER
}
```

- [ ] **Step 4: Create Person entity**

Create `api/src/main/java/pl/piomin/services/api/entity/Person.java`:
```java
package pl.piomin.services.api.entity;

import jakarta.persistence.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@EntityListeners(AuditingEntityListener.class)
public class Person {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String firstName;

    @Column(nullable = false)
    private String lastName;

    @Column(unique = true, nullable = false)
    private String email;

    private String phone;
    private LocalDate birthDate;

    @Enumerated(EnumType.STRING)
    private Gender gender;

    private String street;
    private String city;
    private String country;
    private String zipCode;

    @CreatedDate
    @Column(updatable = false)
    private LocalDateTime createdAt;

    @LastModifiedDate
    private LocalDateTime updatedAt;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getFirstName() { return firstName; }
    public void setFirstName(String firstName) { this.firstName = firstName; }
    public String getLastName() { return lastName; }
    public void setLastName(String lastName) { this.lastName = lastName; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public LocalDate getBirthDate() { return birthDate; }
    public void setBirthDate(LocalDate birthDate) { this.birthDate = birthDate; }
    public Gender getGender() { return gender; }
    public void setGender(Gender gender) { this.gender = gender; }
    public String getStreet() { return street; }
    public void setStreet(String street) { this.street = street; }
    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }
    public String getCountry() { return country; }
    public void setCountry(String country) { this.country = country; }
    public String getZipCode() { return zipCode; }
    public void setZipCode(String zipCode) { this.zipCode = zipCode; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
```

- [ ] **Step 5: Create PersonRepository**

Create `api/src/main/java/pl/piomin/services/api/repository/PersonRepository.java`:
```java
package pl.piomin.services.api.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import pl.piomin.services.api.entity.Person;

public interface PersonRepository extends JpaRepository<Person, Long> {}
```

- [ ] **Step 6: Run tests to verify they pass**

Run: `mvn test -pl api -Dtest=PersonRepositoryTest`
Expected: `BUILD SUCCESS`, 5 tests passed

- [ ] **Step 7: Commit**

```bash
git add api/src/main/java/pl/piomin/services/api/entity/ \
        api/src/main/java/pl/piomin/services/api/repository/ \
        api/src/test/java/pl/piomin/services/api/repository/
git commit -m "feat: add Person entity, Gender enum, and PersonRepository with tests"
```

---

### Task 5: Create PersonService

**Files:**
- Create: `api/src/test/java/pl/piomin/services/api/service/PersonServiceTest.java`
- Create: `api/src/main/java/pl/piomin/services/api/service/PersonService.java`

- [ ] **Step 1: Write failing PersonServiceTest**

Create `api/src/test/java/pl/piomin/services/api/service/PersonServiceTest.java`:
```java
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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `mvn test -pl api -Dtest=PersonServiceTest`
Expected: FAIL — `PersonService` class not found (compilation error)

- [ ] **Step 3: Create PersonService**

Create `api/src/main/java/pl/piomin/services/api/service/PersonService.java`:
```java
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
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `mvn test -pl api -Dtest=PersonServiceTest`
Expected: `BUILD SUCCESS`, 8 tests passed

- [ ] **Step 5: Commit**

```bash
git add api/src/main/java/pl/piomin/services/api/service/ \
        api/src/test/java/pl/piomin/services/api/service/
git commit -m "feat: add PersonService with CRUD operations and unit tests"
```

---

### Task 6: Create PersonController

**Files:**
- Create: `api/src/test/java/pl/piomin/services/api/controller/PersonControllerTest.java`
- Create: `api/src/main/java/pl/piomin/services/api/controller/PersonController.java`

- [ ] **Step 1: Write failing PersonControllerTest**

Create `api/src/test/java/pl/piomin/services/api/controller/PersonControllerTest.java`:
```java
package pl.piomin.services.api.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import pl.piomin.services.api.entity.Person;
import pl.piomin.services.api.service.PersonService;
import pl.piomin.services.security.SecurityConfig;

import java.util.List;
import java.util.NoSuchElementException;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(PersonController.class)
@Import(SecurityConfig.class)
@TestPropertySource(properties = "spring.security.oauth2.resourceserver.jwt.jwk-set-uri=http://localhost/jwks")
class PersonControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean
    private PersonService personService;

    @MockitoBean
    private JwtDecoder jwtDecoder;

    @Test
    void findAll_authenticated_returns200() throws Exception {
        when(personService.findAll()).thenReturn(List.of());
        mockMvc.perform(get("/persons").with(jwt()))
            .andExpect(status().isOk());
    }

    @Test
    void findAll_unauthenticated_returns401() throws Exception {
        mockMvc.perform(get("/persons"))
            .andExpect(status().isUnauthorized());
    }

    @Test
    void findById_authenticated_found_returns200() throws Exception {
        Person p = new Person();
        p.setId(1L);
        p.setFirstName("John");
        p.setLastName("Doe");
        p.setEmail("john@example.com");
        when(personService.findById(1L)).thenReturn(p);

        mockMvc.perform(get("/persons/1").with(jwt()))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.email").value("john@example.com"));
    }

    @Test
    void findById_authenticated_notFound_returns404() throws Exception {
        when(personService.findById(99L)).thenThrow(new NoSuchElementException());

        mockMvc.perform(get("/persons/99").with(jwt()))
            .andExpect(status().isNotFound());
    }

    @Test
    void findById_unauthenticated_returns401() throws Exception {
        mockMvc.perform(get("/persons/1"))
            .andExpect(status().isUnauthorized());
    }

    @Test
    void create_authenticated_returns201() throws Exception {
        Person p = new Person();
        p.setFirstName("Jane");
        p.setLastName("Doe");
        p.setEmail("jane@example.com");
        when(personService.create(any(Person.class))).thenReturn(p);

        mockMvc.perform(post("/persons").with(jwt())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(p)))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.email").value("jane@example.com"));
    }

    @Test
    void create_unauthenticated_returns401() throws Exception {
        mockMvc.perform(post("/persons")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{}"))
            .andExpect(status().isUnauthorized());
    }

    @Test
    void update_authenticated_found_returns200() throws Exception {
        Person p = new Person();
        p.setId(1L);
        p.setEmail("updated@example.com");
        when(personService.update(eq(1L), any(Person.class))).thenReturn(p);

        mockMvc.perform(put("/persons/1").with(jwt())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(p)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.email").value("updated@example.com"));
    }

    @Test
    void update_authenticated_notFound_returns404() throws Exception {
        when(personService.update(eq(99L), any(Person.class))).thenThrow(new NoSuchElementException());

        mockMvc.perform(put("/persons/99").with(jwt())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{}"))
            .andExpect(status().isNotFound());
    }

    @Test
    void update_unauthenticated_returns401() throws Exception {
        mockMvc.perform(put("/persons/1")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{}"))
            .andExpect(status().isUnauthorized());
    }

    @Test
    void delete_authenticated_returns204() throws Exception {
        mockMvc.perform(delete("/persons/1").with(jwt()))
            .andExpect(status().isNoContent());
    }

    @Test
    void delete_authenticated_notFound_returns404() throws Exception {
        doThrow(new NoSuchElementException()).when(personService).delete(99L);

        mockMvc.perform(delete("/persons/99").with(jwt()))
            .andExpect(status().isNotFound());
    }

    @Test
    void delete_unauthenticated_returns401() throws Exception {
        mockMvc.perform(delete("/persons/1"))
            .andExpect(status().isUnauthorized());
    }
}
```

- [ ] **Step 2: Run test to verify it fails**

Run: `mvn test -pl api -Dtest=PersonControllerTest`
Expected: FAIL — `PersonController` class not found (compilation error)

- [ ] **Step 3: Create PersonController**

Create `api/src/main/java/pl/piomin/services/api/controller/PersonController.java`:
```java
package pl.piomin.services.api.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import pl.piomin.services.api.entity.Person;
import pl.piomin.services.api.service.PersonService;

import java.util.List;
import java.util.NoSuchElementException;

@RestController
@RequestMapping("/persons")
public class PersonController {

    private final PersonService service;

    public PersonController(PersonService service) {
        this.service = service;
    }

    @GetMapping
    public List<Person> findAll() {
        return service.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Person> findById(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(service.findById(id));
        } catch (NoSuchElementException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @PostMapping
    public ResponseEntity<Person> create(@RequestBody Person person) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(person));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Person> update(@PathVariable Long id, @RequestBody Person person) {
        try {
            return ResponseEntity.ok(service.update(id, person));
        } catch (NoSuchElementException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        try {
            service.delete(id);
            return ResponseEntity.noContent().build();
        } catch (NoSuchElementException e) {
            return ResponseEntity.notFound().build();
        }
    }
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `mvn test -pl api -Dtest=PersonControllerTest`
Expected: `BUILD SUCCESS`, 13 tests passed

- [ ] **Step 5: Commit**

```bash
git add api/src/main/java/pl/piomin/services/api/controller/ \
        api/src/test/java/pl/piomin/services/api/controller/
git commit -m "feat: add PersonController with full CRUD REST API and security tests"
```

---

### Task 7: Create PersonApplication and Application Config

**Files:**
- Create: `api/src/main/java/pl/piomin/services/api/PersonApplication.java`
- Create: `api/src/main/resources/application.yml`

- [ ] **Step 1: Create PersonApplication**

Create `api/src/main/java/pl/piomin/services/api/PersonApplication.java`:
```java
package pl.piomin.services.api;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.ComponentScan;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;

@SpringBootApplication
@ComponentScan(basePackages = {"pl.piomin.services.api", "pl.piomin.services.security"})
@EnableJpaAuditing
public class PersonApplication {

    public static void main(String[] args) {
        SpringApplication.run(PersonApplication.class, args);
    }
}
```

- [ ] **Step 2: Create application.yml**

Create `api/src/main/resources/application.yml`:
```yaml
spring:
  application:
    name: person-api
  datasource:
    url: ${SPRING_DATASOURCE_URL:jdbc:postgresql://localhost:5432/persons}
    username: ${DB_USERNAME:postgres}
    password: ${DB_PASSWORD:postgres}
  jpa:
    hibernate:
      ddl-auto: create-drop
    show-sql: false
    properties:
      hibernate:
        dialect: org.hibernate.dialect.PostgreSQLDialect
  security:
    oauth2:
      resourceserver:
        jwt:
          issuer-uri: ${KEYCLOAK_ISSUER_URI:http://localhost:8080/realms/spring-boot}

server:
  port: 8080
```

- [ ] **Step 3: Build to verify compilation succeeds**

Run: `mvn package -pl security,api -DskipTests`
Expected: `BUILD SUCCESS`, `api/target/api-1.0.1.jar` created

- [ ] **Step 4: Run all tests across both modules**

Run: `mvn test`
Expected: `BUILD SUCCESS`, all 14 tests pass (1 security + 5 repository + 8 service + 13 controller = 27 total)

- [ ] **Step 5: Commit**

```bash
git add api/src/main/java/pl/piomin/services/api/PersonApplication.java \
        api/src/main/resources/
git commit -m "feat: add PersonApplication main class and application configuration"
```

---

### Task 8: Create Keycloak Realm Configuration

**Files:**
- Create: `keycloak/realm-export.json`

- [ ] **Step 1: Create keycloak/realm-export.json**

```json
{
  "realm": "spring-boot",
  "enabled": true,
  "registrationAllowed": false,
  "clients": [
    {
      "clientId": "api-client",
      "enabled": true,
      "publicClient": false,
      "secret": "api-secret",
      "directAccessGrantsEnabled": true,
      "standardFlowEnabled": true,
      "serviceAccountsEnabled": false,
      "redirectUris": ["*"]
    }
  ],
  "users": [
    {
      "username": "testuser",
      "enabled": true,
      "emailVerified": true,
      "email": "testuser@example.com",
      "firstName": "Test",
      "lastName": "User",
      "credentials": [
        {
          "type": "password",
          "value": "testpassword",
          "temporary": false
        }
      ]
    }
  ]
}
```

- [ ] **Step 2: Commit**

```bash
git add keycloak/
git commit -m "feat: add Keycloak realm configuration for spring-boot realm"
```

---

### Task 9: Create Docker Compose

**Files:**
- Create: `docker-compose.yaml`

- [ ] **Step 1: Create docker-compose.yaml**

```yaml
services:
  postgres:
    image: postgres:16
    environment:
      POSTGRES_DB: persons
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
    ports:
      - "5432:5432"
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 10s
      timeout: 5s
      retries: 5

  keycloak:
    image: quay.io/keycloak/keycloak:24.0
    command: start-dev --import-realm
    environment:
      KEYCLOAK_ADMIN: admin
      KEYCLOAK_ADMIN_PASSWORD: admin
      KC_HTTP_PORT: "8080"
    volumes:
      - ./keycloak:/opt/keycloak/data/import
    ports:
      - "8080:8080"
    depends_on:
      postgres:
        condition: service_healthy
```

- [ ] **Step 2: Commit**

```bash
git add docker-compose.yaml
git commit -m "feat: add Docker Compose for local development with PostgreSQL and Keycloak"
```

---

### Task 10: Create Kubernetes Manifests

**Files:**
- Create: `k8s/secret.yaml`
- Create: `k8s/configmap.yaml`
- Create: `k8s/keycloak-realm-configmap.yaml`
- Create: `k8s/postgres-statefulset.yaml`
- Create: `k8s/postgres-service.yaml`
- Create: `k8s/keycloak-deployment.yaml`
- Create: `k8s/keycloak-service.yaml`
- Create: `k8s/api-deployment.yaml`
- Create: `k8s/api-service.yaml`

- [ ] **Step 1: Create k8s/secret.yaml**

Values are base64("postgres").

```yaml
apiVersion: v1
kind: Secret
metadata:
  name: api-secret
type: Opaque
data:
  DB_USERNAME: cG9zdGdyZXM=
  DB_PASSWORD: cG9zdGdyZXM=
```

- [ ] **Step 2: Create k8s/configmap.yaml**

```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: api-config
data:
  SPRING_DATASOURCE_URL: jdbc:postgresql://postgres:5432/persons
  KEYCLOAK_ISSUER_URI: http://keycloak:8080/realms/spring-boot
```

- [ ] **Step 3: Create k8s/keycloak-realm-configmap.yaml**

```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: keycloak-realm
data:
  realm-export.json: |
    {
      "realm": "spring-boot",
      "enabled": true,
      "registrationAllowed": false,
      "clients": [
        {
          "clientId": "api-client",
          "enabled": true,
          "publicClient": false,
          "secret": "api-secret",
          "directAccessGrantsEnabled": true,
          "standardFlowEnabled": true,
          "redirectUris": ["*"]
        }
      ],
      "users": [
        {
          "username": "testuser",
          "enabled": true,
          "emailVerified": true,
          "email": "testuser@example.com",
          "firstName": "Test",
          "lastName": "User",
          "credentials": [
            {
              "type": "password",
              "value": "testpassword",
              "temporary": false
            }
          ]
        }
      ]
    }
```

- [ ] **Step 4: Create k8s/postgres-statefulset.yaml**

```yaml
apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: postgres
spec:
  serviceName: postgres
  replicas: 1
  selector:
    matchLabels:
      app: postgres
  template:
    metadata:
      labels:
        app: postgres
    spec:
      containers:
        - name: postgres
          image: postgres:16
          env:
            - name: POSTGRES_DB
              value: persons
            - name: POSTGRES_USER
              valueFrom:
                secretKeyRef:
                  name: api-secret
                  key: DB_USERNAME
            - name: POSTGRES_PASSWORD
              valueFrom:
                secretKeyRef:
                  name: api-secret
                  key: DB_PASSWORD
          ports:
            - containerPort: 5432
          volumeMounts:
            - name: postgres-data
              mountPath: /var/lib/postgresql/data
  volumeClaimTemplates:
    - metadata:
        name: postgres-data
      spec:
        accessModes: [ReadWriteOnce]
        resources:
          requests:
            storage: 1Gi
```

- [ ] **Step 5: Create k8s/postgres-service.yaml**

```yaml
apiVersion: v1
kind: Service
metadata:
  name: postgres
spec:
  selector:
    app: postgres
  ports:
    - port: 5432
      targetPort: 5432
```

- [ ] **Step 6: Create k8s/keycloak-deployment.yaml**

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: keycloak
spec:
  replicas: 1
  selector:
    matchLabels:
      app: keycloak
  template:
    metadata:
      labels:
        app: keycloak
    spec:
      containers:
        - name: keycloak
          image: quay.io/keycloak/keycloak:24.0
          args: ["start-dev", "--import-realm"]
          env:
            - name: KEYCLOAK_ADMIN
              value: admin
            - name: KEYCLOAK_ADMIN_PASSWORD
              value: admin
            - name: KC_HTTP_PORT
              value: "8080"
          ports:
            - containerPort: 8080
          volumeMounts:
            - name: realm-config
              mountPath: /opt/keycloak/data/import
      volumes:
        - name: realm-config
          configMap:
            name: keycloak-realm
```

- [ ] **Step 7: Create k8s/keycloak-service.yaml**

```yaml
apiVersion: v1
kind: Service
metadata:
  name: keycloak
spec:
  type: NodePort
  selector:
    app: keycloak
  ports:
    - port: 8080
      targetPort: 8080
      nodePort: 30080
```

- [ ] **Step 8: Create k8s/api-deployment.yaml**

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: person-api
spec:
  replicas: 1
  selector:
    matchLabels:
      app: person-api
  template:
    metadata:
      labels:
        app: person-api
    spec:
      containers:
        - name: person-api
          image: person-api
          envFrom:
            - configMapRef:
                name: api-config
            - secretRef:
                name: api-secret
          ports:
            - containerPort: 8080
```

- [ ] **Step 9: Create k8s/api-service.yaml**

```yaml
apiVersion: v1
kind: Service
metadata:
  name: person-api
spec:
  type: NodePort
  selector:
    app: person-api
  ports:
    - port: 8080
      targetPort: 8080
      nodePort: 30081
```

- [ ] **Step 10: Commit**

```bash
git add k8s/
git commit -m "feat: add Kubernetes manifests for PostgreSQL, Keycloak, and API"
```

---

### Task 11: Create Skaffold Configuration

**Files:**
- Create: `skaffold.yaml`

- [ ] **Step 1: Create skaffold.yaml**

```yaml
apiVersion: skaffold/v4beta11
kind: Config
metadata:
  name: person-api
build:
  artifacts:
    - image: person-api
      context: api
      jib:
        project: pl.piomin.services:api
deploy:
  kubectl:
    manifests:
      - k8s/*.yaml
```

- [ ] **Step 2: Commit**

```bash
git add skaffold.yaml
git commit -m "feat: add Skaffold configuration for local Minikube development with jib builder"
```

---

### Task 12: Create CircleCI Pipeline

**Files:**
- Create: `.circleci/config.yml`

- [ ] **Step 1: Create .circleci/config.yml**

```yaml
version: 2.1

jobs:
  build:
    docker:
      - image: cimg/openjdk:21.0
    steps:
      - checkout
      - restore_cache:
          keys:
            - maven-{{ checksum "pom.xml" }}-{{ checksum "security/pom.xml" }}-{{ checksum "api/pom.xml" }}
            - maven-
      - run:
          name: Build and Test
          command: mvn verify
      - save_cache:
          paths:
            - ~/.m2
          key: maven-{{ checksum "pom.xml" }}-{{ checksum "security/pom.xml" }}-{{ checksum "api/pom.xml" }}

workflows:
  build-and-test:
    jobs:
      - build
```

- [ ] **Step 2: Commit**

```bash
git add .circleci/
git commit -m "feat: add CircleCI pipeline with Maven build, test, and dependency caching"
```

---

### Task 13: Update README

**Files:**
- Modify: `README.md`

- [ ] **Step 1: Replace README.md with the following content**

```markdown
# Claude AI Spring Boot — Person API

A multi-module Spring Boot 3.4.4 REST API exposing CRUD operations on a `Person` resource, secured with JWT/OAuth2 via Keycloak, backed by PostgreSQL, and deployable locally on Kubernetes using Skaffold.

**Version:** 1.0.1

## Modules

| Module | Description |
|--------|-------------|
| `security` | OAuth2 JWT resource server configuration (reusable library) |
| `api` | Spring Boot application — Person CRUD REST API |

## Prerequisites

- Java 21
- Maven 3.9+
- Docker / Docker Compose
- Minikube + kubectl (for Kubernetes)
- Skaffold (for local Kubernetes dev loop)

## Running Locally with Docker Compose

```shell
docker compose up -d
mvn spring-boot:run -pl api
```

API is available at `http://localhost:8081`.

## Running on Kubernetes with Skaffold

```shell
minikube start
skaffold dev
```

API: `http://$(minikube ip):30081`
Keycloak: `http://$(minikube ip):30080`

## Obtaining a JWT Token

```shell
curl -X POST http://localhost:8080/realms/spring-boot/protocol/openid-connect/token \
  -d "grant_type=password" \
  -d "client_id=api-client" \
  -d "client_secret=api-secret" \
  -d "username=testuser" \
  -d "password=testpassword"
```

## API Endpoints

All endpoints require `Authorization: Bearer <token>`.

| Method | Path | Description |
|--------|------|-------------|
| GET | `/persons` | List all persons |
| GET | `/persons/{id}` | Get person by ID (404 if not found) |
| POST | `/persons` | Create person (201) |
| PUT | `/persons/{id}` | Update person (404 if not found) |
| DELETE | `/persons/{id}` | Delete person (204, 404 if not found) |

## Person Fields

`id`, `firstName`, `lastName`, `email`, `phone`, `birthDate`, `gender` (MALE/FEMALE/OTHER), `street`, `city`, `country`, `zipCode`, `createdAt`, `updatedAt`

## Running Tests

```shell
mvn test
```
```

- [ ] **Step 2: Commit**

```bash
git add README.md
git commit -m "docs: update README for Person API v1.0.1"
```
