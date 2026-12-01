import { reservations } from '../src/database/schema';
import { insertFamily } from './support/factories';
import { createTestApp, TODAY, type TestContext } from './support/test-app';

describe('Tutores, pets e histórico de saúde (e2e)', () => {
  let ctx: TestContext;

  beforeAll(async () => {
    ctx = await createTestApp();
  });
  afterAll(() => ctx.close());
  beforeEach(() => ctx.reset());

  describe('tutores', () => {
    it('normaliza telefone e e-mail ao cadastrar', async () => {
      const response = await ctx
        .api()
        .post('/api/v1/owners')
        .send({
          name: '  Carlos   Almeida ',
          phone: '(11) 99999-9999',
          email: ' Carlos@Email.com ',
        })
        .expect(201);

      expect(response.body).toMatchObject({
        name: 'Carlos Almeida',
        phone: '11999999999',
        email: 'carlos@email.com',
        pets: [],
      });
    });

    it('valida campos e rejeita campos desconhecidos', async () => {
      const response = await ctx
        .api()
        .post('/api/v1/owners')
        .send({ name: '', phone: '123', email: 'nope', isAdmin: true })
        .expect(400);

      const fields = response.body.errors.map((error: { field: string }) => error.field).sort();
      expect(fields).toEqual(['email', 'isAdmin', 'name', 'phone']);
    });

    it('rejeita e-mail duplicado (409)', async () => {
      await ctx
        .api()
        .post('/api/v1/owners')
        .send({ name: 'A', phone: '92999990000', email: 'a@a.com' })
        .expect(201);
      const response = await ctx
        .api()
        .post('/api/v1/owners')
        .send({ name: 'B', phone: '92999990001', email: 'A@a.com' })
        .expect(409);
      expect(response.body.code).toBe('EMAIL_ALREADY_IN_USE');
    });

    it('"e se o Carlos mudar de telefone?" — muda em um lugar e as reservas refletem', async () => {
      const { owner, pets } = await insertFamily(ctx.db);
      const reservation = await ctx
        .api()
        .post('/api/v1/reservations')
        .send({
          ownerId: owner.id,
          petIds: [pets[0].id],
          checkIn: '2030-06-20',
          checkOut: '2030-06-22',
        })
        .expect(201);

      await ctx
        .api()
        .patch(`/api/v1/owners/${owner.id}`)
        .send({ phone: '11 98888-7777' })
        .expect(200);

      const reread = await ctx.api().get(`/api/v1/reservations/${reservation.body.id}`).expect(200);
      expect(reread.body.owner.phone).toBe('11988887777');
    });

    it('conta os pets de cada tutor na listagem', async () => {
      await insertFamily(ctx.db, ['DOG', 'CAT']);
      await insertFamily(ctx.db, []);
      const response = await ctx.api().get('/api/v1/owners').expect(200);
      const counts = response.body.data
        .map((owner: { petsCount: number }) => owner.petsCount)
        .sort();
      expect(counts).toEqual([0, 2]);
    });

    it('busca por nome e por telefone com máscara', async () => {
      await ctx
        .api()
        .post('/api/v1/owners')
        .send({ name: 'Mariana Souza', phone: '92988887777' })
        .expect(201);
      await ctx
        .api()
        .post('/api/v1/owners')
        .send({ name: 'João 100%', phone: '92911112222' })
        .expect(201);

      expect(
        (await ctx.api().get('/api/v1/owners').query({ search: 'mari' })).body.meta.total,
      ).toBe(1);
      expect(
        (await ctx.api().get('/api/v1/owners').query({ search: '(92) 98888' })).body.meta.total,
      ).toBe(1);
      // Curingas do usuário são escapados: "%" não vira "qualquer coisa".
      expect((await ctx.api().get('/api/v1/owners').query({ search: '%' })).body.meta.total).toBe(
        1,
      );
    });

    it('não remove tutor com pets (409) e remove tutor sem pets (204)', async () => {
      const { owner } = await insertFamily(ctx.db);
      expect((await ctx.api().delete(`/api/v1/owners/${owner.id}`).expect(409)).body.code).toBe(
        'OWNER_HAS_PETS',
      );

      const lonely = await ctx
        .api()
        .post('/api/v1/owners')
        .send({ name: 'Sem pets', phone: '92900000000' })
        .expect(201);
      await ctx.api().delete(`/api/v1/owners/${lonely.body.id}`).expect(204);
      await ctx.api().get(`/api/v1/owners/${lonely.body.id}`).expect(404);
    });
  });

  describe('pets', () => {
    it('cadastra pet para tutor existente e retorna 404 para tutor inexistente', async () => {
      const { owner } = await insertFamily(ctx.db, []);
      const created = await ctx
        .api()
        .post('/api/v1/pets')
        .send({
          ownerId: owner.id,
          name: 'Rex',
          species: 'DOG',
          breed: 'Labrador',
          birthDate: '2019-03-12',
        })
        .expect(201);
      expect(created.body).toMatchObject({ name: 'Rex', species: 'DOG', owner: { id: owner.id } });

      const missing = await ctx
        .api()
        .post('/api/v1/pets')
        .send({ ownerId: 999, name: 'X', species: 'CAT' })
        .expect(404);
      expect(missing.body.code).toBe('OWNER_NOT_FOUND');
    });

    it('rejeita espécie inválida (400) e nascimento no futuro (422)', async () => {
      const { owner } = await insertFamily(ctx.db, []);
      await ctx
        .api()
        .post('/api/v1/pets')
        .send({ ownerId: owner.id, name: 'X', species: 'DRAGON' })
        .expect(400);
      const future = await ctx
        .api()
        .post('/api/v1/pets')
        .send({ ownerId: owner.id, name: 'X', species: 'DOG', birthDate: '2031-01-01' })
        .expect(422);
      expect(future.body.code).toBe('BIRTH_DATE_IN_FUTURE');
    });

    it('não permite trocar o tutor pela edição', async () => {
      const { pets } = await insertFamily(ctx.db);
      const response = await ctx
        .api()
        .patch(`/api/v1/pets/${pets[0].id}`)
        .send({ ownerId: 2 })
        .expect(400);
      expect(response.body.errors[0]).toMatchObject({
        field: 'ownerId',
        messages: ['campo não permitido'],
      });
    });

    it.each([
      ['em andamento', TODAY, '2030-06-12'],
      ['futura', '2030-06-20', '2030-06-22'],
    ])(
      'não troca a espécie de quem divide o canil em reserva %s',
      async (_case, checkIn, checkOut) => {
        const { owner, pets } = await insertFamily(ctx.db, ['DOG', 'DOG']);
        const petIds = pets.map((pet) => pet.id);
        await ctx
          .api()
          .post('/api/v1/reservations')
          .send({ ownerId: owner.id, petIds, checkIn, checkOut })
          .expect(201);

        const response = await ctx
          .api()
          .patch(`/api/v1/pets/${pets[0].id}`)
          .send({ species: 'CAT' })
          .expect(409);
        expect(response.body).toMatchObject({ code: 'PET_SHARES_KENNEL', sharedStays: 1 });

        // Os outros dados continuam editáveis, mesmo reenviando a espécie atual.
        const renamed = await ctx
          .api()
          .patch(`/api/v1/pets/${pets[0].id}`)
          .send({ name: 'Rex', species: 'DOG' })
          .expect(200);
        expect(renamed.body).toMatchObject({ name: 'Rex', species: 'DOG' });
      },
    );

    it('troca a espécie de quem fica sozinho ou teve a reserva dividida cancelada', async () => {
      const { owner, pets } = await insertFamily(ctx.db, ['DOG', 'DOG']);
      const [rex, bolinha] = pets;
      const period = { checkIn: '2030-06-20', checkOut: '2030-06-22' };
      const shared = await ctx
        .api()
        .post('/api/v1/reservations')
        .send({ ownerId: owner.id, petIds: [rex.id, bolinha.id], ...period })
        .expect(201);
      await ctx.api().patch(`/api/v1/reservations/${shared.body.id}/cancel`).expect(200);
      await ctx
        .api()
        .post('/api/v1/reservations')
        .send({ ownerId: owner.id, petIds: [rex.id], ...period })
        .expect(201);

      const response = await ctx
        .api()
        .patch(`/api/v1/pets/${rex.id}`)
        .send({ species: 'CAT' })
        .expect(200);
      expect(response.body.species).toBe('CAT');
    });

    it('não remove pet com histórico de reservas', async () => {
      const { owner, pets } = await insertFamily(ctx.db);
      await ctx
        .api()
        .post('/api/v1/reservations')
        .send({
          ownerId: owner.id,
          petIds: [pets[0].id],
          checkIn: '2030-06-20',
          checkOut: '2030-06-21',
        })
        .expect(201);
      expect((await ctx.api().delete(`/api/v1/pets/${pets[0].id}`).expect(409)).body.code).toBe(
        'PET_HAS_RESERVATIONS',
      );
    });
  });

  describe('histórico de saúde do "Rex"', () => {
    it('registra e consulta o histórico individual do pet, mais recente primeiro', async () => {
      const { pets } = await insertFamily(ctx.db, ['DOG', 'DOG']);
      const [rex, bolinha] = pets;
      const url = `/api/v1/pets/${rex.id}/health-records`;

      await ctx
        .api()
        .post(url)
        .send({ type: 'VACCINE', description: 'V10', recordedAt: '2030-01-10' })
        .expect(201);
      await ctx
        .api()
        .post(url)
        .send({ type: 'ALLERGY', description: 'Frango', recordedAt: '2030-05-02' })
        .expect(201);
      await ctx
        .api()
        .post(`/api/v1/pets/${bolinha.id}/health-records`)
        .send({ type: 'VACCINE', description: 'Raiva', recordedAt: '2030-02-01' })
        .expect(201);

      const history = await ctx.api().get(url).expect(200);
      expect(history.body.map((record: { description: string }) => record.description)).toEqual([
        'Frango',
        'V10',
      ]);

      const vaccines = await ctx.api().get(url).query({ type: 'VACCINE' }).expect(200);
      expect(vaccines.body).toHaveLength(1);
    });

    it('trata pet inexistente, data futura e registro de outro pet', async () => {
      const { pets } = await insertFamily(ctx.db, ['DOG', 'DOG']);
      await ctx.api().get('/api/v1/pets/999/health-records').expect(404);
      const future = await ctx
        .api()
        .post(`/api/v1/pets/${pets[0].id}/health-records`)
        .send({ type: 'VACCINE', description: 'X', recordedAt: '2030-06-11' })
        .expect(422);
      expect(future.body.code).toBe('HEALTH_RECORD_IN_FUTURE');

      const record = await ctx
        .api()
        .post(`/api/v1/pets/${pets[0].id}/health-records`)
        .send({ type: 'OBSERVATION', description: 'X', recordedAt: '2030-06-10' })
        .expect(201);
      // Não dá para apagar o registro do Rex pela rota da Bolinha.
      await ctx
        .api()
        .delete(`/api/v1/pets/${pets[1].id}/health-records/${record.body.id}`)
        .expect(404);
      await ctx
        .api()
        .delete(`/api/v1/pets/${pets[0].id}/health-records/${record.body.id}`)
        .expect(204);
    });
  });

  describe('canis, preços e erros gerais', () => {
    it('lista os 15 canis e não desativa canil com reserva futura', async () => {
      const kennels = await ctx.api().get('/api/v1/kennels').expect(200);
      expect(kennels.body).toHaveLength(15);

      const { owner, pets } = await insertFamily(ctx.db);
      const reservation = await ctx
        .api()
        .post('/api/v1/reservations')
        .send({
          ownerId: owner.id,
          petIds: [pets[0].id],
          checkIn: '2030-06-10',
          checkOut: '2030-06-12',
        })
        .expect(201);
      const kennelId = reservation.body.kennel.id;

      const blocked = await ctx
        .api()
        .patch(`/api/v1/kennels/${kennelId}`)
        .send({ active: false })
        .expect(409);
      expect(blocked.body.code).toBe('KENNEL_HAS_UPCOMING_RESERVATIONS');
      const occupied = (await ctx.api().get('/api/v1/kennels')).body.find(
        (k: { id: number }) => k.id === kennelId,
      );
      expect(occupied).toMatchObject({
        occupiedToday: true,
        currentReservationId: reservation.body.id,
      });
    });

    it('desativa um canil cuja última reserva termina hoje', async () => {
      const { owner } = await insertFamily(ctx.db);
      await ctx.db.insert(reservations).values({
        ownerId: owner.id,
        kennelId: 1,
        checkIn: '2030-06-08',
        checkOut: TODAY,
        nights: 2,
        dailyRate: '80.00',
        totalAmount: '160.00',
      });

      const response = await ctx
        .api()
        .patch('/api/v1/kennels/1')
        .send({ active: false })
        .expect(200);
      expect(response.body).toMatchObject({ number: 1, active: false, occupiedToday: false });
      await ctx.api().patch('/api/v1/kennels/999').send({ active: false }).expect(404);
    });

    it('não permite preço retroativo nem duas vigências no mesmo dia', async () => {
      expect(
        (
          await ctx
            .api()
            .post('/api/v1/daily-rates')
            .send({ amount: 90, validFrom: '2030-06-01' })
            .expect(422)
        ).body.code,
      ).toBe('RATE_IN_THE_PAST');
      await ctx
        .api()
        .post('/api/v1/daily-rates')
        .send({ amount: 90, validFrom: '2030-07-01' })
        .expect(201);
      expect(
        (
          await ctx
            .api()
            .post('/api/v1/daily-rates')
            .send({ amount: 91, validFrom: '2030-07-01' })
            .expect(409)
        ).body.code,
      ).toBe('RATE_ALREADY_SCHEDULED');
      await ctx
        .api()
        .post('/api/v1/daily-rates')
        .send({ amount: 90.123, validFrom: '2030-08-01' })
        .expect(400);
      expect(
        (await ctx.api().get('/api/v1/daily-rates/effective').query({ date: '2030-07-15' })).body
          .amount,
      ).toBe('90.00');
    });

    it('responde Problem Details para JSON malformado, rota inexistente e requestId', async () => {
      const malformed = await ctx
        .api()
        .post('/api/v1/owners')
        .set('Content-Type', 'application/json')
        .set('X-Request-Id', 'teste-123')
        .send('{"name": ')
        .expect(400);
      expect(malformed.body).toMatchObject({
        code: 'MALFORMED_REQUEST_BODY',
        requestId: 'teste-123',
      });
      expect(malformed.headers['x-request-id']).toBe('teste-123');

      const notFound = await ctx.api().get('/api/v1/nada').expect(404);
      expect(notFound.body.code).toBe('ROUTE_NOT_FOUND');

      await ctx.api().get('/health').expect(200, { status: 'ok', database: 'up' });
    });
  });
});
