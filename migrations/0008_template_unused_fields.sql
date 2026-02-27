ALTER TABLE module_templates ADD COLUMN IF NOT EXISTS unused_fields jsonb DEFAULT '[]'::jsonb;
