-- V2: Create tenant table and seed the default tenant.
-- Uses a fixed UUID literal (no pgcrypto extension required).

CREATE TABLE tenant (
    id          BIGSERIAL,
    external_id UUID         NOT NULL,
    slug        VARCHAR(64)  NOT NULL,
    name        VARCHAR(255) NOT NULL,
    status      VARCHAR(32)  NOT NULL DEFAULT 'ACTIVE',
    created_at  TIMESTAMP    NOT NULL DEFAULT now(),
    updated_at  TIMESTAMP,
    CONSTRAINT pk_tenant            PRIMARY KEY (id),
    CONSTRAINT uk_tenant_external_id UNIQUE (external_id),
    CONSTRAINT uk_tenant_slug        UNIQUE (slug)
);

INSERT INTO tenant (external_id, slug, name, status)
VALUES ('00000000-0000-0000-0000-000000000001', 'default', 'Default Tenant', 'ACTIVE')
ON CONFLICT (slug) DO NOTHING;
