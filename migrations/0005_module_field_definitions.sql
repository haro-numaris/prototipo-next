CREATE TABLE IF NOT EXISTS module_field_definitions (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  module_id VARCHAR NOT NULL,
  key VARCHAR NOT NULL,
  label TEXT NOT NULL,
  type VARCHAR NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  settings JSONB DEFAULT '{}'::jsonb,
  created_by TEXT,
  created_at TIMESTAMP DEFAULT now()
);

CREATE TABLE IF NOT EXISTS template_field_refs (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  module_id VARCHAR NOT NULL,
  template_id VARCHAR NOT NULL,
  field_definition_id VARCHAR NOT NULL,
  field_key VARCHAR NOT NULL,
  created_at TIMESTAMP DEFAULT now()
);

CREATE TABLE IF NOT EXISTS report_template_field_refs (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  report_template_id VARCHAR NOT NULL,
  module_id VARCHAR NOT NULL,
  field_definition_id VARCHAR NOT NULL,
  field_key VARCHAR NOT NULL,
  usage_type VARCHAR NOT NULL,
  created_at TIMESTAMP DEFAULT now()
);
