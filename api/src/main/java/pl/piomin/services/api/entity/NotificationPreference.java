package pl.piomin.services.api.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "notification_preference",
    uniqueConstraints = @UniqueConstraint(columnNames = {"tenant_id", "owner_subject"}))
public class NotificationPreference {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "tenant_id", nullable = false)
    private Tenant tenant;

    @Column(name = "owner_subject", nullable = false)
    private String ownerSubject;

    @Column(name = "default_sound", nullable = false)
    private String defaultSound = "default";

    @Column(name = "sound_low", nullable = false)
    private String soundLow = "default";

    @Column(name = "sound_medium", nullable = false)
    private String soundMedium = "default";

    @Column(name = "sound_high", nullable = false)
    private String soundHigh = "default";

    public NotificationPreference() {}

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Tenant getTenant() {
        return tenant;
    }

    public void setTenant(Tenant tenant) {
        this.tenant = tenant;
    }

    public String getOwnerSubject() {
        return ownerSubject;
    }

    public void setOwnerSubject(String ownerSubject) {
        this.ownerSubject = ownerSubject;
    }

    public String getDefaultSound() {
        return defaultSound;
    }

    public void setDefaultSound(String defaultSound) {
        this.defaultSound = defaultSound;
    }

    public String getSoundLow() {
        return soundLow;
    }

    public void setSoundLow(String soundLow) {
        this.soundLow = soundLow;
    }

    public String getSoundMedium() {
        return soundMedium;
    }

    public void setSoundMedium(String soundMedium) {
        this.soundMedium = soundMedium;
    }

    public String getSoundHigh() {
        return soundHigh;
    }

    public void setSoundHigh(String soundHigh) {
        this.soundHigh = soundHigh;
    }
}
