import { eq } from 'drizzle-orm';
import { kennels } from '../src/database/schema';
import { insertFamily, insertOwner, insertPet } from './support/factories';
import { createTestApp, type TestContext } from './support/test-app';

const BASE = '/api/v1/reservations';

describe('Reservas (e2e)', () => {
  let ctx: TestContext;

  beforeAll(async () => {
    ctx = await createTestApp();
  });
  afterAll(() => ctx.close());
  beforeEach(() => ctx.reset());

  const book = (body: Record<string, unknown>) => ctx.api().post(BASE).send(body);

  describe('criação', () => {
    it('cria reserva com preço por canil × diárias e escolhe o canil automaticamente', async () => {
      const { owner, pets } = await insertFamily(ctx.db, ['DOG', 'DOG']);

      const response = await book({
        ownerId: owner.id,
        petIds: pets.map((pet) => pet.id),
        checkIn: '2030-06-10',
        checkOut: '2030-06-15',
      }).expect(201);

      expect(response.body).toMatchObject({
        status: 'CONFIRMED',
        phase: 'IN_PROGRESS',
        nights: 5,
        dailyRate: '80.00',
        // Dois cachorros no mesmo canil pagam um canil só.
        totalAmount: '400.00',
        kennel: { number: 1 },
        owner: { id: owner.id },
      });
      expect(response.body.pets).toHaveLength(2);
    });

    it('permite saída e entrada no mesmo dia no mesmo canil (intervalo semiaberto)', async () => {
      const first = await insertFamily(ctx.db);
      const second = await insertFamily(ctx.db);
      const kennelId = (await ctx.db.select().from(kennels).where(eq(kennels.number, 3)))[0].id;

      await book({
        ownerId: first.owner.id,
        petIds: [first.pets[0].id],
        checkIn: '2030-06-10',
        checkOut: '2030-06-12',
        kennelId,
      }).expect(201);
      await book({
        ownerId: second.owner.id,
        petIds: [second.pets[0].id],
        checkIn: '2030-06-12',
        checkOut: '2030-06-14',
        kennelId,
      }).expect(201);
    });

    it('rejeita canil específico já ocupado (409 KENNEL_UNAVAILABLE)', async () => {
      const first = await insertFamily(ctx.db);
      const second = await insertFamily(ctx.db);
      const [kennel] = await ctx.db.select().from(kennels).where(eq(kennels.number, 1));

      await book({
        ownerId: first.owner.id,
        petIds: [first.pets[0].id],
        checkIn: '2030-06-10',
        checkOut: '2030-06-15',
        kennelId: kennel.id,
      }).expect(201);
      const response = await book({
        ownerId: second.owner.id,
        petIds: [second.pets[0].id],
        checkIn: '2030-06-14',
        checkOut: '2030-06-16',
        kennelId: kennel.id,
      }).expect(409);

      expect(response.body.code).toBe('KENNEL_UNAVAILABLE');
    });

    it('recusa a 16ª reserva simultânea: hotel lotado (409 HOTEL_FULL)', async () => {
      for (let i = 0; i < 15; i++) {
        const family = await insertFamily(ctx.db);
        await book({
          ownerId: family.owner.id,
          petIds: [family.pets[0].id],
          checkIn: '2030-06-20',
          checkOut: '2030-06-25',
        }).expect(201);
      }
      const late = await insertFamily(ctx.db);

      const response = await book({
        ownerId: late.owner.id,
        petIds: [late.pets[0].id],
        checkIn: '2030-06-24',
        checkOut: '2030-06-26',
      }).expect(409);
      expect(response.body).toMatchObject({ code: 'HOTEL_FULL', status: 409 });

      // No dia da saída de todos, há vagas de novo.
      await book({
        ownerId: late.owner.id,
        petIds: [late.pets[0].id],
        checkIn: '2030-06-25',
        checkOut: '2030-06-26',
      }).expect(201);
    });

    it('não deixa o mesmo pet em duas reservas sobrepostas (409 PET_ALREADY_BOOKED)', async () => {
      const { owner, pets } = await insertFamily(ctx.db);
      await book({
        ownerId: owner.id,
        petIds: [pets[0].id],
        checkIn: '2030-06-10',
        checkOut: '2030-06-15',
      }).expect(201);

      const response = await book({
        ownerId: owner.id,
        petIds: [pets[0].id],
        checkIn: '2030-06-14',
        checkOut: '2030-06-18',
      }).expect(409);
      expect(response.body.code).toBe('PET_ALREADY_BOOKED');
      expect(response.body.conflicts).toHaveLength(1);
    });

    it('ignora canis desativados ao escolher automaticamente', async () => {
      await ctx.db.update(kennels).set({ active: false }).where(eq(kennels.number, 1));
      const { owner, pets } = await insertFamily(ctx.db);

      const response = await book({
        ownerId: owner.id,
        petIds: [pets[0].id],
        checkIn: '2030-06-10',
        checkOut: '2030-06-11',
      }).expect(201);
      expect(response.body.kennel.number).toBe(2);
    });

    it('rejeita canil específico desativado (422) e inexistente (404)', async () => {
      const [kennel] = await ctx.db
        .update(kennels)
        .set({ active: false })
        .where(eq(kennels.number, 1))
        .returning();
      const { owner, pets } = await insertFamily(ctx.db);
      const base = {
        ownerId: owner.id,
        petIds: [pets[0].id],
        checkIn: '2030-06-10',
        checkOut: '2030-06-11',
      };

      expect((await book({ ...base, kennelId: kennel.id }).expect(422)).body.code).toBe(
        'KENNEL_INACTIVE',
      );
      expect((await book({ ...base, kennelId: 9999 }).expect(404)).body.code).toBe(
        'KENNEL_NOT_FOUND',
      );
    });

    it('congela o preço: nova diária não altera reservas existentes e vale pela data de entrada', async () => {
      const { owner, pets } = await insertFamily(ctx.db, ['DOG', 'CAT']);
      const before = await book({
        ownerId: owner.id,
        petIds: [pets[0].id],
        checkIn: '2030-06-28',
        checkOut: '2030-07-02',
      }).expect(201);

      await ctx
        .api()
        .post('/api/v1/daily-rates')
        .send({ amount: 95.5, validFrom: '2030-07-01' })
        .expect(201);
      const after = await book({
        ownerId: owner.id,
        petIds: [pets[1].id],
        checkIn: '2030-07-01',
        checkOut: '2030-07-03',
      }).expect(201);

      expect(before.body.totalAmount).toBe('320.00');
      expect(after.body).toMatchObject({ dailyRate: '95.50', totalAmount: '191.00' });
      const reread = await ctx.api().get(`${BASE}/${before.body.id}`).expect(200);
      expect(reread.body.totalAmount).toBe('320.00');
    });
  });

  describe('regras de compartilhamento de canil', () => {
    it('rejeita pets de tutores diferentes (422 PET_OWNER_MISMATCH)', async () => {
      const carlos = await insertFamily(ctx.db);
      const joao = await insertFamily(ctx.db);

      const response = await book({
        ownerId: carlos.owner.id,
        petIds: [carlos.pets[0].id, joao.pets[0].id],
        checkIn: '2030-06-10',
        checkOut: '2030-06-12',
      }).expect(422);
      expect(response.body.code).toBe('PET_OWNER_MISMATCH');
    });

    it('rejeita gato dividindo canil com cachorro (422 KENNEL_SHARING_DOGS_ONLY)', async () => {
      const { owner, pets } = await insertFamily(ctx.db, ['DOG', 'CAT']);
      const response = await book({
        ownerId: owner.id,
        petIds: pets.map((pet) => pet.id),
        checkIn: '2030-06-10',
        checkOut: '2030-06-12',
      }).expect(422);
      expect(response.body.code).toBe('KENNEL_SHARING_DOGS_ONLY');
    });

    it('rejeita 3 pets em um canil (422 TOO_MANY_PETS_PER_KENNEL)', async () => {
      const { owner, pets } = await insertFamily(ctx.db, ['DOG', 'DOG', 'DOG']);
      const response = await book({
        ownerId: owner.id,
        petIds: pets.map((pet) => pet.id),
        checkIn: '2030-06-10',
        checkOut: '2030-06-12',
      }).expect(422);
      expect(response.body.code).toBe('TOO_MANY_PETS_PER_KENNEL');
    });
  });

  describe('validação de entrada e ids inexistentes', () => {
    it.each([
      ['data inexistente', { checkIn: '2030-02-30', checkOut: '2030-06-12' }, 'checkIn'],
      ['formato brasileiro', { checkIn: '10/06/2030', checkOut: '2030-06-12' }, 'checkIn'],
      ['data com horário', { checkIn: '2030-06-10', checkOut: '2030-06-12T10:00:00Z' }, 'checkOut'],
      ['petIds vazio', { petIds: [] }, 'petIds'],
      ['petIds repetidos', { petIds: [1, 1] }, 'petIds'],
      ['ownerId texto', { ownerId: 'abc' }, 'ownerId'],
    ])('400 para %s', async (_, override, field) => {
      const { owner, pets } = await insertFamily(ctx.db);
      const response = await book({
        ownerId: owner.id,
        petIds: [pets[0].id],
        checkIn: '2030-06-10',
        checkOut: '2030-06-12',
        ...override,
      }).expect(400);

      expect(response.headers['content-type']).toContain('application/problem+json');
      expect(response.body.code).toBe('VALIDATION_FAILED');
      expect(response.body.errors.map((error: { field: string }) => error.field)).toContain(field);
    });

    it.each([
      ['saída antes da entrada', '2030-06-12', '2030-06-11', 'INVALID_STAY_PERIOD'],
      ['saída igual à entrada', '2030-06-12', '2030-06-12', 'INVALID_STAY_PERIOD'],
      ['entrada no passado', '2030-06-09', '2030-06-12', 'CHECK_IN_IN_THE_PAST'],
      ['estadia longa demais', '2030-06-10', '2030-12-10', 'STAY_TOO_LONG'],
    ])('422 para %s', async (_, checkIn, checkOut, code) => {
      const { owner, pets } = await insertFamily(ctx.db);
      const response = await book({
        ownerId: owner.id,
        petIds: [pets[0].id],
        checkIn,
        checkOut,
      }).expect(422);
      expect(response.body.code).toBe(code);
    });

    it('404 para tutor e pets inexistentes, listando todos os ids ausentes', async () => {
      const owner = await insertOwner(ctx.db);
      const pet = await insertPet(ctx.db, owner.id);

      expect(
        (
          await book({
            ownerId: 999,
            petIds: [pet.id],
            checkIn: '2030-06-10',
            checkOut: '2030-06-12',
          }).expect(404)
        ).body.code,
      ).toBe('OWNER_NOT_FOUND');
      const response = await book({
        ownerId: owner.id,
        petIds: [pet.id, 998, 999],
        checkIn: '2030-06-10',
        checkOut: '2030-06-12',
      }).expect(404);
      expect(response.body).toMatchObject({ code: 'PET_NOT_FOUND', ids: [998, 999] });
    });

    it('404 para reserva inexistente e 400 para id malformado', async () => {
      expect((await ctx.api().get(`${BASE}/12345`).expect(404)).body.code).toBe(
        'RESERVATION_NOT_FOUND',
      );
      expect((await ctx.api().get(`${BASE}/abc`).expect(400)).body.code).toBe('VALIDATION_FAILED');
      await ctx.api().get(`${BASE}/-1`).expect(400);
      await ctx.api().get(`${BASE}/99999999999`).expect(400);
    });
  });

  describe('cancelamento', () => {
    it('cancela reserva futura, libera o canil e não deixa cancelar duas vezes', async () => {
      const first = await insertFamily(ctx.db);
      const second = await insertFamily(ctx.db);
      const [kennel] = await ctx.db.select().from(kennels).where(eq(kennels.number, 1));
      const created = await book({
        ownerId: first.owner.id,
        petIds: [first.pets[0].id],
        checkIn: '2030-06-20',
        checkOut: '2030-06-22',
        kennelId: kennel.id,
      }).expect(201);

      const cancelled = await ctx.api().patch(`${BASE}/${created.body.id}/cancel`).expect(200);
      expect(cancelled.body).toMatchObject({ status: 'CANCELLED', phase: 'CANCELLED' });
      expect(cancelled.body.cancelledAt).not.toBeNull();

      await book({
        ownerId: second.owner.id,
        petIds: [second.pets[0].id],
        checkIn: '2030-06-20',
        checkOut: '2030-06-22',
        kennelId: kennel.id,
      }).expect(201);
      const again = await ctx.api().patch(`${BASE}/${created.body.id}/cancel`).expect(409);
      expect(again.body.code).toBe('RESERVATION_ALREADY_CANCELLED');
    });

    it('não cancela reserva que já começou', async () => {
      const { owner, pets } = await insertFamily(ctx.db);
      const created = await book({
        ownerId: owner.id,
        petIds: [pets[0].id],
        checkIn: '2030-06-10',
        checkOut: '2030-06-12',
      }).expect(201);
      const response = await ctx.api().patch(`${BASE}/${created.body.id}/cancel`).expect(409);
      expect(response.body.code).toBe('RESERVATION_ALREADY_STARTED');
    });
  });

  describe('consultas', () => {
    it('filtra por fase, pet e período, e expõe o histórico do pet', async () => {
      const { owner, pets } = await insertFamily(ctx.db, ['DOG', 'DOG']);
      const [rex, bolinha] = pets;
      await book({
        ownerId: owner.id,
        petIds: [rex.id],
        checkIn: '2030-06-10',
        checkOut: '2030-06-12',
      }).expect(201);
      await book({
        ownerId: owner.id,
        petIds: [rex.id, bolinha.id],
        checkIn: '2030-07-01',
        checkOut: '2030-07-05',
      }).expect(201);

      const upcoming = await ctx.api().get(BASE).query({ phase: 'UPCOMING' }).expect(200);
      expect(upcoming.body.meta.total).toBe(1);

      const rexHistory = await ctx.api().get(`/api/v1/pets/${rex.id}/reservations`).expect(200);
      expect(rexHistory.body.meta.total).toBe(2);
      const bolinhaHistory = await ctx
        .api()
        .get(`/api/v1/pets/${bolinha.id}/reservations`)
        .expect(200);
      expect(bolinhaHistory.body.meta.total).toBe(1);

      const july = await ctx
        .api()
        .get(BASE)
        .query({ from: '2030-07-01', to: '2030-08-01', order: 'asc' })
        .expect(200);
      expect(july.body.data).toHaveLength(1);

      await ctx.api().get(BASE).query({ from: '2030-07-01', to: '2030-06-01' }).expect(422);
      await ctx.api().get('/api/v1/pets/999/reservations').expect(404);
    });
  });

  describe('disponibilidade', () => {
    it('informa canis livres, valor estimado e ocupação por dia', async () => {
      const { owner, pets } = await insertFamily(ctx.db);
      await book({
        ownerId: owner.id,
        petIds: [pets[0].id],
        checkIn: '2030-06-11',
        checkOut: '2030-06-13',
      }).expect(201);

      const availability = await ctx
        .api()
        .get('/api/v1/availability')
        .query({ checkIn: '2030-06-12', checkOut: '2030-06-14' })
        .expect(200);
      expect(availability.body).toMatchObject({
        available: true,
        nights: 2,
        totalKennels: 15,
        availableKennelsCount: 14,
        estimatedTotal: '160.00',
      });

      const occupancy = await ctx
        .api()
        .get('/api/v1/availability/occupancy')
        .query({ from: '2030-06-10', to: '2030-06-14' })
        .expect(200);
      expect(occupancy.body.days.map((day: { occupied: number }) => day.occupied)).toEqual([
        0, 1, 1, 0,
      ]);

      await ctx.api().get('/api/v1/availability').query({ checkIn: '2030-06-12' }).expect(400);
      await ctx
        .api()
        .get('/api/v1/availability')
        .query({ checkIn: '2030-06-01', checkOut: '2030-06-03' })
        .expect(200);
      const tooLong = await ctx
        .api()
        .get('/api/v1/availability')
        .query({ checkIn: '2030-06-12', checkOut: '2031-05-12' })
        .expect(422);
      expect(tooLong.body.code).toBe('STAY_TOO_LONG');
      await ctx
        .api()
        .get('/api/v1/availability/occupancy')
        .query({ from: '2030-06-10', to: '2030-12-31' })
        .expect(422);
    });
  });
});
