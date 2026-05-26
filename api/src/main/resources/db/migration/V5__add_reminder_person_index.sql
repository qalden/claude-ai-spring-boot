-- V5: Add supporting index on reminder.person_id.
-- The FK constraint added in V1 (fk_reminder_person) has no backing index, which causes
-- full table scans on findByPersonId, countByPersonIdAndTenantIdAndOwnerSubject, and the FK
-- check performed by PostgreSQL on person DELETE. This index fixes all three.
CREATE INDEX idx_reminder_person_id ON reminder(person_id);
