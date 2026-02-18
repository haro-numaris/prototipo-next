ALTER TABLE custom_modules ADD COLUMN IF NOT EXISTS status varchar NOT NULL DEFAULT 'ACTIVE';
ALTER TABLE custom_modules ADD COLUMN IF NOT EXISTS archived_at timestamp;
ALTER TABLE custom_modules ADD COLUMN IF NOT EXISTS archived_by text;
