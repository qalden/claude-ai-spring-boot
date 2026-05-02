-- V3: Add tenant_id to person table.
-- Backfills existing rows to the default tenant, makes column NOT NULL,
-- adds FK, composite index, and swaps global email UNIQUE for per-tenant per-owner UNIQUE.

ALTER TABLE person ADD COLUMN tenant_id BIGINT;

UPDATE person SET tenant_id = (SELECT id FROM tenant WHERE slug = 'default');

ALTER TABLE person ALTER COLUMN tenant_id SET NOT NULL;

ALTER TABLE person
    ADD CONSTRAINT fk_person_tenant FOREIGN KEY (tenant_id) REFERENCES tenant(id);

CREATE INDEX idx_person_tenant_owner ON person (tenant_id, owner_subject);

-- Replace the global email unique constraint with per-tenant per-owner uniqueness.
ALTER TABLE person DROP CONSTRAINT uk_person_email;

ALTER TABLE person
    ADD CONSTRAINT uk_person_tenant_owner_email UNIQUE (tenant_id, owner_subject, email);
