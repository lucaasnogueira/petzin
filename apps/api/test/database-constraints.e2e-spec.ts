import { sql } from 'drizzle-orm';
import { findPgError, PgErrorCode } from '../src/database/pg-errors';
import { insertFamily } from './support/factories';
import { createTestApp, type TestContext } from './support/test-app';

/**
 * Prova que as invariantes valem no próprio banco, mesmo para quem escrever SQL direto
 * (outro sistema, um script, um bug futuro na API).
 */
describe('Integridade no banco (e2e)', () => {
  let ctx: TestContext;

  beforeAll(async () => {
    ctx = await createTestApp();
  });
  afterAll(() => ctx.close());
  beforeEach(() => ctx.reset());

  async function expectPgError(promise: Promise<unknown>, code: string, constraint?: string) {
    const error = await promise.then(
      () => undefined,
      (caught: unknown) => caught,
    );
    const pgError = findPgError(error);
    expect(pgError?.code).toBe(code);
    if (constraint) expect(pgError?.constraint).toBe(constraint);
  }

  const insertReservation = (
    ownerId: number,
    checkIn: string,
    checkOut: string,
    status = 'CONFIRMED',
  ) =>
    ctx.db.execute<{ id: number }>(sql`
      insert into reservations (owner_id, kennel_id, check_in, check_out, nights, daily_rate, total_amount, status, cancelled_at)
      values (${ownerId}, 1, ${checkIn}, ${checkOut}, (${checkOut}::date - ${checkIn}::date),
              80, (${checkOut}::date - ${checkIn}::date) * 80, ${status}::reservation_status,
              case when ${status} = 'CANCELLED' then now() end)
      returning id`);

  it('EXCLUDE constraint impede duas reservas confirmadas sobrepostas no mesmo canil', async () => {
    const { owner } = await insertFamily(ctx.db);
    await insertReservation(owner.id, '2030-06-10', '2030-06-15');

    await expectPgError(
      insertReservation(owner.id, '2030-06-14', '2030-06-16'),
      PgErrorCode.ExclusionViolation,
      'reservations_no_kennel_overlap',
    );
    // Encostar (saída = entrada) e reservas canceladas não conflitam.
    await insertReservation(owner.id, '2030-06-15', '2030-06-16');
    await insertReservation(owner.id, '2030-06-10', '2030-06-15', 'CANCELLED');
  });

  it('CHECKs garantem período válido e total coerente com diárias × diária', async () => {
    const { owner } = await insertFamily(ctx.db);
    await expectPgError(
      insertReservation(owner.id, '2030-06-15', '2030-06-10'),
      PgErrorCode.CheckViolation,
    );
    await expectPgError(
      ctx.db.execute(sql`
        insert into reservations (owner_id, kennel_id, check_in, check_out, nights, daily_rate, total_amount)
        values (${owner.id}, 1, '2030-06-10', '2030-06-12', 2, 80, 999)`),
      PgErrorCode.CheckViolation,
      'reservations_total_chk',
    );
  });

  it('FK composta impede associar pet de outro tutor à reserva', async () => {
    const carlos = await insertFamily(ctx.db);
    const joao = await insertFamily(ctx.db);
    const { rows } = await insertReservation(carlos.owner.id, '2030-06-10', '2030-06-12');

    await expectPgError(
      ctx.db.execute(sql`
        insert into reservation_pets (reservation_id, pet_id, owner_id)
        values (${rows[0].id}, ${joao.pets[0].id}, ${carlos.owner.id})`),
      PgErrorCode.ForeignKeyViolation,
      'reservation_pets_pet_fk',
    );
  });

  it('trigger limita a 2 pets por reserva', async () => {
    const { owner, pets } = await insertFamily(ctx.db, ['DOG', 'DOG', 'DOG']);
    const { rows } = await insertReservation(owner.id, '2030-06-10', '2030-06-12');
    const values = pets.map((pet) => sql`(${rows[0].id}, ${pet.id}, ${owner.id})`);

    await expectPgError(
      ctx.db.execute(sql`
        insert into reservation_pets (reservation_id, pet_id, owner_id) values ${sql.join(values, sql`, `)}`),
      PgErrorCode.CheckViolation,
      'reservation_pets_max_two',
    );
  });
});
