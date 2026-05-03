package pl.piomin.services.api.entity;

import jakarta.persistence.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;
import java.util.Objects;

@Entity
@Table(
    name = "api_key",
    uniqueConstraints = @UniqueConstraint(name = "uk_api_key_key_id", columnNames = "key_id"),
    indexes = @Index(name = "idx_api_key_tenant_owner", columnList = "tenant_id, owner_subject")
)
@EntityListeners(AuditingEntityListener.class)
public class ApiKey {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "key_id", nullable = false, updatable = false, length = 32)
    private String keyId;

    @Column(name = "secret_hash", nullable = false, updatable = false)
    private byte[] secretHash;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "tenant_id", nullable = false,
        foreignKey = @ForeignKey(name = "fk_api_key_tenant"))
    private Tenant tenant;

    @Column(name = "owner_subject", nullable = false, length = 255)
    private String ownerSubject;

    @Column(nullable = false, length = 100)
    private String label;

    @CreatedDate
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "revoked_at")
    private LocalDateTime revokedAt;

    /** For JPA. */
    protected ApiKey() {}

    public ApiKey(String keyId, byte[] secretHash, Tenant tenant, String ownerSubject, String label) {
        if (keyId == null || keyId.isBlank()) throw new IllegalArgumentException("keyId is required");
        if (secretHash == null) throw new IllegalArgumentException("secretHash is required");
        if (tenant == null) throw new IllegalArgumentException("tenant is required");
        if (ownerSubject == null || ownerSubject.isBlank()) throw new IllegalArgumentException("ownerSubject is required");
        if (label == null || label.isBlank()) throw new IllegalArgumentException("label is required");
        this.keyId = keyId;
        this.secretHash = secretHash;
        this.tenant = tenant;
        this.ownerSubject = ownerSubject;
        this.label = label;
    }

    /** Mark this key revoked. Idempotent: subsequent calls are no-ops. */
    public void revoke() {
        if (revokedAt == null) {
            revokedAt = LocalDateTime.now();
        }
    }

    public Long getId() { return id; }
    public String getKeyId() { return keyId; }
    public byte[] getSecretHash() { return secretHash; }
    public Tenant getTenant() { return tenant; }
    public String getOwnerSubject() { return ownerSubject; }
    public String getLabel() { return label; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getRevokedAt() { return revokedAt; }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof ApiKey other)) return false;
        if (id == null || other.id == null) return false;
        return Objects.equals(id, other.id);
    }

    @Override
    public int hashCode() {
        return id != null ? Objects.hash(id) : System.identityHashCode(this);
    }
}
