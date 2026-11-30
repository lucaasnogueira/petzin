CREATE TYPE "public"."health_record_type" AS ENUM('VACCINE', 'CONSULTATION', 'MEDICATION', 'ALLERGY', 'OBSERVATION');--> statement-breakpoint
CREATE TYPE "public"."reservation_status" AS ENUM('CONFIRMED', 'CANCELLED');--> statement-breakpoint
CREATE TYPE "public"."species" AS ENUM('DOG', 'CAT', 'OTHER');--> statement-breakpoint
CREATE TABLE "daily_rates" (
	"id" serial PRIMARY KEY NOT NULL,
	"amount" numeric(10, 2) NOT NULL,
	"valid_from" date NOT NULL,
	"created_at" timestamp (3) with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "daily_rates_valid_from_unique" UNIQUE("valid_from"),
	CONSTRAINT "daily_rates_amount_positive_chk" CHECK ("daily_rates"."amount" > 0)
);
--> statement-breakpoint
CREATE TABLE "health_records" (
	"id" serial PRIMARY KEY NOT NULL,
	"pet_id" integer NOT NULL,
	"type" "health_record_type" NOT NULL,
	"description" varchar(1000) NOT NULL,
	"recorded_at" date NOT NULL,
	"created_at" timestamp (3) with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "kennels" (
	"id" serial PRIMARY KEY NOT NULL,
	"number" integer NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp (3) with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "kennels_number_unique" UNIQUE("number"),
	CONSTRAINT "kennels_number_positive_chk" CHECK ("kennels"."number" > 0)
);
--> statement-breakpoint
CREATE TABLE "owners" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(120) NOT NULL,
	"phone" varchar(20) NOT NULL,
	"email" varchar(160),
	"created_at" timestamp (3) with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp (3) with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "owners_email_unique" UNIQUE("email"),
	CONSTRAINT "owners_phone_digits_chk" CHECK ("owners"."phone" ~ '^[0-9]{10,13}$')
);
--> statement-breakpoint
CREATE TABLE "pets" (
	"id" serial PRIMARY KEY NOT NULL,
	"owner_id" integer NOT NULL,
	"name" varchar(80) NOT NULL,
	"species" "species" NOT NULL,
	"breed" varchar(80),
	"birth_date" date,
	"notes" varchar(500),
	"created_at" timestamp (3) with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp (3) with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "pets_id_owner_id_key" UNIQUE("id","owner_id")
);
--> statement-breakpoint
CREATE TABLE "reservation_pets" (
	"reservation_id" integer NOT NULL,
	"pet_id" integer NOT NULL,
	"owner_id" integer NOT NULL,
	CONSTRAINT "reservation_pets_pkey" PRIMARY KEY("reservation_id","pet_id")
);
--> statement-breakpoint
CREATE TABLE "reservations" (
	"id" serial PRIMARY KEY NOT NULL,
	"owner_id" integer NOT NULL,
	"kennel_id" integer NOT NULL,
	"check_in" date NOT NULL,
	"check_out" date NOT NULL,
	"nights" integer NOT NULL,
	"daily_rate" numeric(10, 2) NOT NULL,
	"total_amount" numeric(10, 2) NOT NULL,
	"status" "reservation_status" DEFAULT 'CONFIRMED' NOT NULL,
	"notes" varchar(500),
	"cancelled_at" timestamp (3) with time zone,
	"created_at" timestamp (3) with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp (3) with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "reservations_id_owner_id_key" UNIQUE("id","owner_id"),
	CONSTRAINT "reservations_period_chk" CHECK ("reservations"."check_out" > "reservations"."check_in"),
	CONSTRAINT "reservations_nights_chk" CHECK ("reservations"."nights" = ("reservations"."check_out" - "reservations"."check_in")),
	CONSTRAINT "reservations_total_chk" CHECK ("reservations"."total_amount" = "reservations"."nights" * "reservations"."daily_rate"),
	CONSTRAINT "reservations_cancelled_at_chk" CHECK (("reservations"."status" = 'CANCELLED') = ("reservations"."cancelled_at" IS NOT NULL))
);
--> statement-breakpoint
ALTER TABLE "health_records" ADD CONSTRAINT "health_records_pet_id_pets_id_fk" FOREIGN KEY ("pet_id") REFERENCES "public"."pets"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pets" ADD CONSTRAINT "pets_owner_id_owners_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."owners"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reservation_pets" ADD CONSTRAINT "reservation_pets_reservation_fk" FOREIGN KEY ("reservation_id","owner_id") REFERENCES "public"."reservations"("id","owner_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reservation_pets" ADD CONSTRAINT "reservation_pets_pet_fk" FOREIGN KEY ("pet_id","owner_id") REFERENCES "public"."pets"("id","owner_id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reservations" ADD CONSTRAINT "reservations_owner_id_owners_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."owners"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reservations" ADD CONSTRAINT "reservations_kennel_id_kennels_id_fk" FOREIGN KEY ("kennel_id") REFERENCES "public"."kennels"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "health_records_pet_id_recorded_at_idx" ON "health_records" USING btree ("pet_id","recorded_at" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "owners_name_idx" ON "owners" USING btree ("name");--> statement-breakpoint
CREATE INDEX "pets_owner_id_idx" ON "pets" USING btree ("owner_id");--> statement-breakpoint
CREATE INDEX "pets_name_idx" ON "pets" USING btree ("name");--> statement-breakpoint
CREATE INDEX "reservation_pets_pet_id_idx" ON "reservation_pets" USING btree ("pet_id");--> statement-breakpoint
CREATE INDEX "reservations_owner_id_idx" ON "reservations" USING btree ("owner_id");--> statement-breakpoint
CREATE INDEX "reservations_period_idx" ON "reservations" USING btree ("check_in","check_out");