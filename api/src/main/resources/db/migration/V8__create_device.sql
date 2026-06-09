-- V8__create_device.sql
CREATE TABLE device (
    id            BIGSERIAL PRIMARY KEY,
    tenant_id     BIGINT NOT NULL REFERENCES tenant(id),
    owner_subject VARCHAR(255) NOT NULL,
    push_token    VARCHAR(512) NOT NULL,
    platform      VARCHAR(10) NOT NULL CHECK (platform IN ('IOS','ANDROID')),
    created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (tenant_id, owner_subject, push_token)
);
CREATE INDEX idx_device_tenant_owner ON device(tenant_id, owner_subject);
