package pl.piomin.services.api.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;
import java.util.Objects;

@Entity
@Table(name = "device",
    uniqueConstraints = @UniqueConstraint(columnNames = {"tenant_id","owner_subject","push_token"}),
    indexes = @Index(name = "idx_device_tenant_owner", columnList = "tenant_id,owner_subject"))
@EntityListeners(AuditingEntityListener.class)
public class Device {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "tenant_id", nullable = false, updatable = false)
    private Tenant tenant;

    @Column(nullable = false, updatable = false)
    private String ownerSubject;

    @Column(name = "push_token", nullable = false, length = 512)
    private String pushToken;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 10)
    private Platform platform;

    @CreatedDate
    @Column(updatable = false)
    private LocalDateTime createdAt;

    public enum Platform {
        IOS, ANDROID
    }

    /** For JPA. */
    protected Device() {}

    public Device(Tenant tenant, String ownerSubject, String pushToken, Platform platform) {
        if (tenant == null) throw new IllegalArgumentException("tenant is required");
        if (ownerSubject == null || ownerSubject.isBlank()) throw new IllegalArgumentException("ownerSubject is required");
        if (pushToken == null || pushToken.isBlank()) throw new IllegalArgumentException("pushToken is required");
        if (platform == null) throw new IllegalArgumentException("platform is required");
        this.tenant = tenant;
        this.ownerSubject = ownerSubject;
        this.pushToken = pushToken;
        this.platform = platform;
    }

    // ---- Getters (no setters for id / owner / tenant / audit fields) ----

    public Long getId() { return id; }

    @JsonIgnore
    public Tenant getTenant() { return tenant; }

    public String getOwnerSubject() { return ownerSubject; }

    public String getPushToken() { return pushToken; }

    public Platform getPlatform() { return platform; }

    public LocalDateTime getCreatedAt() { return createdAt; }

    // ---- JPA-safe equals/hashCode ----

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof Device other)) return false;
        if (id == null || other.id == null) return false;
        return Objects.equals(id, other.id);
    }

    @Override
    public int hashCode() {
        return id != null ? id.hashCode() : System.identityHashCode(this);
    }
}
