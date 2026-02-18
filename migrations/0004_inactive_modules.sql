-- Rename archived columns to inactivated
ALTER TABLE custom_modules RENAME COLUMN archived_at TO inactivated_at;
ALTER TABLE custom_modules RENAME COLUMN archived_by TO inactivated_by;

-- Update existing ARCHIVED status to INACTIVE
UPDATE custom_modules SET status = 'INACTIVE' WHERE status = 'ARCHIVED';
