-- V9__create_notification_preference.sql
CREATE TABLE notification_preference (
    id             BIGSERIAL PRIMARY KEY,
    tenant_id      BIGINT NOT NULL REFERENCES tenant(id),
    owner_subject  VARCHAR(255) NOT NULL,
    default_sound  VARCHAR(100) NOT NULL DEFAULT 'default',
    sound_low      VARCHAR(100) NOT NULL DEFAULT 'default',
    sound_medium   VARCHAR(100) NOT NULL DEFAULT 'default',
    sound_high     VARCHAR(100) NOT NULL DEFAULT 'default',
    UNIQUE (tenant_id, owner_subject)
);
