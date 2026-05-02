-- V4: Add tenant_id to reminder table.
-- Mirrors V3 shape (no email constraint to swap).

ALTER TABLE reminder ADD COLUMN tenant_id BIGINT;

UPDATE reminder SET tenant_id = (SELECT id FROM tenant WHERE slug = 'default');

ALTER TABLE reminder ALTER COLUMN tenant_id SET NOT NULL;

ALTER TABLE reminder
    ADD CONSTRAINT fk_reminder_tenant FOREIGN KEY (tenant_id) REFERENCES tenant(id);

CREATE INDEX idx_reminder_tenant_owner ON reminder (tenant_id, owner_subject);
