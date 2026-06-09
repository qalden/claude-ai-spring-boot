-- V7__add_snoozed_until_to_reminder.sql
ALTER TABLE reminder ADD COLUMN snoozed_until TIMESTAMPTZ;
