CREATE TABLE "visits" (
	"id" serial PRIMARY KEY,
	"visitor_id" text NOT NULL,
	"source" text DEFAULT 'direct' NOT NULL,
	"installed" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "visits_created_at_idx" ON "visits" ("created_at");--> statement-breakpoint
CREATE INDEX "visits_visitor_id_idx" ON "visits" ("visitor_id");