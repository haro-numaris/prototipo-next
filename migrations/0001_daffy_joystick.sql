CREATE TABLE "zones" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"description" text,
	"coordinates" jsonb NOT NULL,
	"zone_type" varchar DEFAULT 'polygon' NOT NULL,
	"radius" integer,
	"center_lat" text,
	"center_lng" text,
	"tags" jsonb DEFAULT '[]'::jsonb,
	"created_by" text NOT NULL,
	"modified_by" text NOT NULL,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
