import { sql } from 'drizzle-orm';
import { insertFamily } from './support/factories';
import { createTestApp, type TestContext } from './support/test-app';

/**
 * O cenário que uma validação apenas na aplicação não cobre: várias requisições
 * simultâneas disputando os últimos canis. Sem a trava da agenda, duas requisições veriam o
 * mesmo canil livre; a EXCLUDE constraint impediria o overbooking, mas com erros e deadlocks.
 *
 * Corridas são intermitentes: o cenário principal se repete para não passar por sorte.
 */
describe('Concorrência (e2e)', () => {
  let ctx: TestContext;

  beforeAll(async () => {
    ctx = await createTestApp();
  });
  afterAll(() => ctx.close());
  beforeEach(() => ctx.reset());

  it.each(Array.from({ length: 10 }, (_, round) => round + 1))(
    '25 reservas simultâneas: exatamente 15 confirmadas, 10 recusadas (rodada %i)',
    async () => {
      const families = await Promise.all(Array.from({ length: 25 }, () => insertFamily(ctx.db)));

      const responses = await Promise.all(
        families.map(({ owner, pets }) =>
          ctx
            .api()
            .post('/api/v1/reservations')
            .send({
              ownerId: owner.id,
              petIds: [pets[0].id],
              checkIn: '2030-06-15',
              checkOut: '2030-06-20',
            }),
        ),
      );

      const statuses = responses.map((response) => response.status);
      expect(statuses.filter((status) => status === 201)).toHaveLength(15);
      expect(statuses.filter((status) => status === 409)).toHaveLength(10);
      expect(
        responses.filter((r) => r.status === 409).every((r) => r.body.code === 'HOTEL_FULL'),
      ).toBe(true);

      // Nenhum canil ficou com duas reservas.
      const result = await ctx.db.execute<{ kennels: number; reservations: number }>(sql`
      select count(distinct kennel_id)::int as kennels, count(*)::int as reservations
      from reservations where status = 'CONFIRMED'`);
      expect(result.rows[0]).toEqual({ kennels: 15, reservations: 15 });
    },
  );

  it('desativar um canil e reservá-lo ao mesmo tempo nunca deixa canil inativo com reserva', async () => {
    const { owner, pets } = await insertFamily(ctx.db);

    const [deactivation, booking] = await Promise.all([
      ctx.api().patch('/api/v1/kennels/1').send({ active: false }),
      ctx
        .api()
        .post('/api/v1/reservations')
        .send({
          ownerId: owner.id,
          petIds: [pets[0].id],
          checkIn: '2030-06-15',
          checkOut: '2030-06-20',
          kennelId: 1,
        }),
    ]);

    // Quem chega depois é recusado: a reserva (422) ou a desativação (409).
    expect([
      [200, 422],
      [409, 201],
    ]).toContainEqual([deactivation.status, booking.status]);
  });

  it('trocar a espécie e reservar o canil dividido ao mesmo tempo nunca mistura espécies', async () => {
    const { owner, pets } = await insertFamily(ctx.db, ['DOG', 'DOG']);

    const [change, booking] = await Promise.all([
      ctx.api().patch(`/api/v1/pets/${pets[0].id}`).send({ species: 'CAT' }),
      ctx
        .api()
        .post('/api/v1/reservations')
        .send({
          ownerId: owner.id,
          petIds: pets.map((pet) => pet.id),
          checkIn: '2030-06-15',
          checkOut: '2030-06-20',
        }),
    ]);

    // Quem chega depois é recusado: a reserva (422) ou a troca de espécie (409).
    expect([
      [200, 422],
      [409, 201],
    ]).toContainEqual([change.status, booking.status]);
  });

  it('o mesmo pet reservado 5 vezes ao mesmo tempo: só uma reserva é aceita', async () => {
    const { owner, pets } = await insertFamily(ctx.db);

    const responses = await Promise.all(
      Array.from({ length: 5 }, () =>
        ctx
          .api()
          .post('/api/v1/reservations')
          .send({
            ownerId: owner.id,
            petIds: [pets[0].id],
            checkIn: '2030-06-15',
            checkOut: '2030-06-20',
          }),
      ),
    );

    expect(responses.filter((response) => response.status === 201)).toHaveLength(1);
    expect(
      responses.filter((r) => r.status === 409).every((r) => r.body.code === 'PET_ALREADY_BOOKED'),
    ).toBe(true);
  });
});
