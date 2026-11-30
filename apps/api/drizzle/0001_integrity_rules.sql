-- Regras de integridade que o schema do Drizzle não consegue declarar.
-- Ficam no banco (e não só na aplicação) porque são invariantes do negócio:
-- valem para qualquer cliente que escrever no banco e resistem a condições de corrida.

-- 1) Um canil não pode ter duas reservas CONFIRMADAS com períodos sobrepostos.
--    daterange(check_in, check_out, '[)') é semiaberto: o dia de saída não é ocupado,
--    então uma saída e uma entrada no mesmo dia, no mesmo canil, não conflitam.
--    btree_gist permite combinar igualdade (kennel_id) com sobreposição (&&) no mesmo índice GiST.
CREATE EXTENSION IF NOT EXISTS btree_gist;
--> statement-breakpoint
ALTER TABLE "reservations"
  ADD CONSTRAINT "reservations_no_kennel_overlap"
  EXCLUDE USING gist (
    "kennel_id" WITH =,
    daterange("check_in", "check_out", '[)') WITH &&
  ) WHERE ("status" = 'CONFIRMED');
--> statement-breakpoint

-- 2) Um canil comporta no máximo 2 pets (regra física do hotel).
--    A regra "dois pets só se forem cachorros do mesmo tutor" é validada na aplicação;
--    o "mesmo tutor" também é garantido pelas FKs compostas de reservation_pets.
CREATE OR REPLACE FUNCTION enforce_max_pets_per_reservation() RETURNS trigger AS $$
BEGIN
  IF (SELECT count(*) FROM reservation_pets WHERE reservation_id = NEW.reservation_id) > 2 THEN
    RAISE EXCEPTION 'A reserva % excede o limite de 2 pets por canil', NEW.reservation_id
      USING ERRCODE = 'check_violation', CONSTRAINT = 'reservation_pets_max_two';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
--> statement-breakpoint
CREATE CONSTRAINT TRIGGER "reservation_pets_max_two"
  AFTER INSERT OR UPDATE ON "reservation_pets"
  DEFERRABLE INITIALLY DEFERRED
  FOR EACH ROW EXECUTE FUNCTION enforce_max_pets_per_reservation();
