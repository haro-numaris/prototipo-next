ALTER TABLE "module_templates" ADD COLUMN "records_created_count" integer NOT NULL DEFAULT 0;
ALTER TABLE "module_templates" ADD COLUMN "last_used_at" timestamp;
