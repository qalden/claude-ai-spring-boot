package pl.piomin.services.api.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Objects;

@Entity
@EntityListeners(AuditingEntityListener.class)
@Table(uniqueConstraints = @UniqueConstraint(
    name = "uk_person_tenant_owner_email",
    columnNames = {"tenant_id", "owner_subject", "email"}
))
public class Person {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "tenant_id", nullable = false, updatable = false)
    private Tenant tenant;

    @Column(nullable = false, updatable = false)
    private String ownerSubject;

    @Column(nullable = false)
    private String firstName;

    @Column(nullable = false)
    private String lastName;

    @Column(nullable = false)
    private String email;

    private String phone;
    private LocalDate birthDate;

    @Enumerated(EnumType.STRING)
    private Gender gender;

    @Embedded
    private Address address;

    @CreatedDate
    @Column(updatable = false)
    private LocalDateTime createdAt;

    @LastModifiedDate
    private LocalDateTime updatedAt;

    /** For JPA. */
    protected Person() {}

    public Person(Tenant tenant, String ownerSubject, String firstName, String lastName, String email) {
        if (tenant == null) throw new IllegalArgumentException("tenant is required");
        if (ownerSubject == null || ownerSubject.isBlank()) throw new IllegalArgumentException("ownerSubject is required");
        if (firstName == null || firstName.isBlank()) throw new IllegalArgumentException("firstName is required");
        if (lastName == null || lastName.isBlank()) throw new IllegalArgumentException("lastName is required");
        if (email == null || email.isBlank()) throw new IllegalArgumentException("email is required");
        if (!email.contains("@")) throw new IllegalArgumentException("email must contain @");
        this.tenant = tenant;
        this.ownerSubject = ownerSubject;
        this.firstName = firstName;
        this.lastName = lastName;
        this.email = email;
    }

    // ---- Behavior methods ----

    public void updateContactDetails(String phone, LocalDate birthDate, Gender gender) {
        this.phone = phone;
        this.birthDate = birthDate;
        this.gender = gender;
    }

    public void updateAddress(String street, String city, String country, String zipCode) {
        this.address = new Address(street, city, country, zipCode);
    }

    public void changeEmail(String newEmail) {
        if (newEmail == null || newEmail.isBlank()) throw new IllegalArgumentException("email is required");
        if (!newEmail.contains("@")) throw new IllegalArgumentException("email must contain @");
        this.email = newEmail;
    }

    // ---- Getters (no setters for id / owner / tenant / audit fields) ----

    public Long getId() { return id; }
    @JsonIgnore public Tenant getTenant() { return tenant; }
    public String getOwnerSubject() { return ownerSubject; }
    public String getFirstName() { return firstName; }
    public String getLastName() { return lastName; }
    public String getEmail() { return email; }
    public String getPhone() { return phone; }
    public LocalDate getBirthDate() { return birthDate; }
    public Gender getGender() { return gender; }
    public Address getAddress() { return address; }

    // Flatten address fields for backward-compatible JSON serialisation
    public String getStreet() { return address != null ? address.getStreet() : null; }
    public String getCity() { return address != null ? address.getCity() : null; }
    public String getCountry() { return address != null ? address.getCountry() : null; }
    public String getZipCode() { return address != null ? address.getZipCode() : null; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }

    // ---- JPA-safe equals/hashCode ----

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof Person other)) return false;
        if (id == null || other.id == null) return false;
        return Objects.equals(id, other.id);
    }

    @Override
    public int hashCode() {
        return id != null ? Objects.hash(id) : System.identityHashCode(this);
    }
}
