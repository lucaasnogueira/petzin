import { Client } from 'pg';
import { TEST_DATABASE_URL } from './support/env';
import { insertFamily } from './support/factories';
import { createTestApp, type TestContext } from './support/test-app';

const MAX_INT4 = 2_147_483_647;

/** Entradas hostis ou inesperadas devem virar 4xx com `code`, nunca 500. */
describe('Robustez da API (e2e)', () => {
  let ctx: TestContext;

  beforeAll(async () => {
    ctx = await createTestApp();
  });
  afterAll(() => ctx.close());
  beforeEach(() => ctx.reset());

  it.each(['name', 'phone'])(
    'PATCH não aceita null no campo obrigatório %s do tutor',
    async (field) => {
      const { owner } = await insertFamily(ctx.db);
      const response = await ctx
        .api()
        .patch(`/api/v1/owners/${owner.id}`)
        .send({ [field]: null })
        .expect(400);
      expect(response.body.errors[0].field).toBe(field);
    },
  );

  it('PATCH limpa com null apenas os campos que podem ficar vazios', async () => {
    const { owner, pets } = await insertFamily(ctx.db);
    const pet = await ctx
      .api()
      .patch(`/api/v1/pets/${pets[0].id}`)
      .send({ breed: null, birthDate: null, notes: null })
      .expect(200);
    expect(pet.body).toMatchObject({ breed: null, birthDate: null, notes: null });
    await ctx.api().patch(`/api/v1/pets/${pets[0].id}`).send({ species: null }).expect(400);
    await ctx.api().patch(`/api/v1/owners/${owner.id}`).send({ email: '' }).expect(200);
    await ctx.api().patch(`/api/v1/owners/${owner.id}`).send({}).expect(200);
    await ctx.api().patch('/api/v1/owners/999').send({ name: 'X' }).expect(404);
    await ctx.api().patch('/api/v1/pets/999').send({ name: 'X' }).expect(404);
  });

  it('rejeita ids e páginas fora do intervalo do banco', async () => {
    const tooBig = MAX_INT4 + 1;
    await ctx
      .api()
      .post('/api/v1/pets')
      .send({ ownerId: tooBig, name: 'X', species: 'DOG' })
      .expect(400);
    await ctx.api().get(`/api/v1/pets?ownerId=${tooBig}`).expect(400);
    await ctx.api().get('/api/v1/owners?page=1e300').expect(400);
    await ctx
      .api()
      .post('/api/v1/reservations')
      .send({ ownerId: 1, petIds: [tooBig], checkIn: '2030-06-15', checkOut: '2030-06-16' })
      .expect(400);
  });

  it('limita a diária para que o total da estadia sempre caiba no banco', async () => {
    await ctx
      .api()
      .post('/api/v1/daily-rates')
      .send({ amount: 99_999_999.99, validFrom: '2030-06-11' })
      .expect(400);
    await ctx
      .api()
      .post('/api/v1/daily-rates')
      .send({ amount: 100_000, validFrom: '2030-06-11' })
      .expect(201);

    const { owner, pets } = await insertFamily(ctx.db);
    const longest = await ctx
      .api()
      .post('/api/v1/reservations')
      .send({
        ownerId: owner.id,
        petIds: [pets[0].id],
        checkIn: '2030-06-11',
        checkOut: '2030-09-09',
      })
      .expect(201);
    expect(longest.body.totalAmount).toBe('9000000.00');
  });

  it('descarta o caractere nulo e preserva quebras de linha nas observações', async () => {
    const owner = await ctx
      .api()
      .post('/api/v1/owners')
      .send({ name: 'Ana\0 Lima', phone: '92999999999' })
      .expect(201);
    expect(owner.body.name).toBe('Ana Lima');

    const { pets } = await insertFamily(ctx.db);
    const pet = await ctx
      .api()
      .patch(`/api/v1/pets/${pets[0].id}`)
      .send({ notes: 'Ração própria\nRemédio às 8h' })
      .expect(200);
    expect(pet.body.notes).toBe('Ração própria\nRemédio às 8h');
  });

  it('trata kennelId null como escolha automática', async () => {
    const { owner, pets } = await insertFamily(ctx.db);
    const response = await ctx
      .api()
      .post('/api/v1/reservations')
      .send({
        ownerId: owner.id,
        petIds: [pets[0].id],
        checkIn: '2030-06-15',
        checkOut: '2030-06-16',
        kennelId: null,
      })
      .expect(201);
    expect(response.body.kennel.number).toBe(1);
  });

  it('explica em português os limites da paginação', async () => {
    const response = await ctx
      .api()
      .get('/api/v1/owners')
      .query({ page: 0, pageSize: 1000 })
      .expect(400);
    expect(response.body.errors).toEqual([
      { field: 'page', messages: ['page deve ser no mínimo 1'] },
      { field: 'pageSize', messages: ['pageSize deve ser no máximo 100'] },
    ]);
  });

  it('sobrevive à queda das conexões com o banco', async () => {
    const admin = new Client({ connectionString: TEST_DATABASE_URL });
    await admin.connect();
    await admin.query(
      `select pg_terminate_backend(pid) from pg_stat_activity
       where datname = current_database() and pid <> pg_backend_pid()`,
    );
    await admin.end();
    // Tempo para o pool perceber as conexões perdidas.
    await new Promise((resolve) => setTimeout(resolve, 200));

    await ctx.api().get('/health').expect(200);
    await ctx.api().get('/api/v1/kennels').expect(200);
  });
});
