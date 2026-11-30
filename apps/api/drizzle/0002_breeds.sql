CREATE TABLE "breeds" (
	"id" serial PRIMARY KEY NOT NULL,
	"species" "species" NOT NULL,
	"name" varchar(80) NOT NULL,
	"created_at" timestamp (3) with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp (3) with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "breeds_species_name_key" UNIQUE("species","name")
);
--> statement-breakpoint
CREATE UNIQUE INDEX "breeds_species_lower_name_key" ON "breeds" USING btree ("species",lower("name"));--> statement-breakpoint
-- Raças mais comuns. Ficam na migration (e não no seed, que roda a cada boot) para que uma raça
-- removida pelo usuário não volte sozinha.
INSERT INTO "breeds" ("species", "name")
SELECT 'DOG'::"species", unnest(ARRAY['Vira-lata', 'Akita', 'Beagle', 'Border Collie', 'Boxer',
  'Buldogue Francês', 'Buldogue Inglês', 'Chihuahua', 'Chow-chow', 'Cocker Spaniel', 'Dachshund',
  'Dálmata', 'Doberman', 'Golden Retriever', 'Husky Siberiano', 'Labrador', 'Lhasa Apso',
  'Lulu da Pomerânia', 'Maltês', 'Pastor Alemão', 'Pinscher', 'Pit Bull', 'Poodle', 'Pug',
  'Rottweiler', 'Schnauzer', 'Shih Tzu', 'Spitz Alemão', 'Yorkshire'])
UNION ALL
SELECT 'CAT'::"species", unnest(ARRAY['Sem raça definida', 'Angorá', 'Bengal', 'British Shorthair',
  'Maine Coon', 'Persa', 'Ragdoll', 'Siamês', 'Sphynx']);
--> statement-breakpoint
-- Raças que só existiam como texto nos pets entram no catálogo...
INSERT INTO "breeds" ("species", "name")
SELECT "species", min("breed") FROM "pets" WHERE "breed" IS NOT NULL
GROUP BY "species", lower("breed")
ON CONFLICT DO NOTHING;
--> statement-breakpoint
-- ...e os pets passam a usar a grafia do catálogo, para a FK abaixo valer.
UPDATE "pets" SET "breed" = b."name"
FROM "breeds" b
WHERE b."species" = "pets"."species" AND lower(b."name") = lower("pets"."breed")
  AND b."name" <> "pets"."breed";
--> statement-breakpoint
ALTER TABLE "pets" ADD CONSTRAINT "pets_breed_fk" FOREIGN KEY ("species","breed") REFERENCES "public"."breeds"("species","name") ON DELETE restrict ON UPDATE cascade;--> statement-breakpoint
CREATE INDEX "pets_species_breed_idx" ON "pets" USING btree ("species","breed");