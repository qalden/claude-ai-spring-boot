package pl.piomin.services.api.entity;

import jakarta.persistence.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;
import java.util.Objects;
import java.util.UUID;

@Entity
@EntityListeners(AuditingEntityListener.class)
public class Tenant {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, updatable = false)
    private UUID externalId;

    @Column(nullable = false, unique = true)
    private String slug;

    @Column(nullable = false)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TenantStatus status;

    @CreatedDate
    @Column(updatable = false)
    private LocalDateTime createdAt;

    @LastModifiedDate
    private LocalDateTime updatedAt;

    /** For JPA. */
    protected Tenant() {}

    public Tenant(String slug, String name) {
        if (slug == null || slug.isBlank()) throw new IllegalArgumentException("slug is required");
        if (name == null || name.isBlank()) throw new IllegalArgumentException("name is required");
        this.slug = slug;
        this.name = name;
        this.status = TenantStatus.ACTIVE;
    }

    @PrePersist
    void assignExternalId() {
        if (externalId == null) externalId = UUID.randomUUID();
    }

    public Long getId() { return id; }
    public UUID getExternalId() { return externalId; }
    public String getSlug() { return slug; }
    public String getName() { return name; }
    public TenantStatus getStatus() { return status; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof Tenant other)) return false;
        if (id == null || other.id == null) return false;
        return Objects.equals(id, other.id);
    }

    @Override
    public int hashCode() {
        return id != null ? Objects.hash(id) : System.identityHashCode(this);
    }
}
