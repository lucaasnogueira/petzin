import { insertOwner } from './support/factories';
import { createTestApp, type TestContext } from './support/test-app';

describe('Raças (e2e)', () => {
  let ctx: TestContext;

  beforeAll(async () => {
    ctx = await createTestApp();
  });
  beforeEach(() => ctx.reset());
  afterAll(() => ctx.close());

  const create = (species: string, names: unknown) =>
    ctx.api().post('/api/v1/breeds').send({ species, names });
  const createPet = (ownerId: number, body: object) =>
    ctx
      .api()
      .post('/api/v1/pets')
      .send({ ownerId, name: 'Rex', ...body });
  const find = async (species: string, search: string) => {
    const response = await ctx.api().get('/api/v1/breeds').query({ species, search }).expect(200);
    return (response.body as { data: Array<{ id: number; name: string }> }).data[0];
  };

  it('a migration já traz raças comuns por espécie', async () => {
    expect(await find('DOG', 'labrador')).toMatchObject({ name: 'Labrador', species: 'DOG' });
    expect(await find('CAT', 'labrador')).toBeUndefined();
  });

  it('cadastra várias de uma vez, ignorando as repetidas e as que já existem', async () => {
    const response = await create('DOG', ['  Lote   Um ', 'lote um', 'Lote Dois', 'LABRADOR']);
    expect(response.status).toBe(201);
    expect(response.body.created.map(({ name }: { name: string }) => name)).toEqual([
      'Lote Um',
      'Lote Dois',
    ]);
    expect(response.body.skipped).toBe(2);
  });

  it('a busca não depende de acento', async () => {
    expect(await find('CAT', 'siames')).toMatchObject({ name: 'Siamês' });
    await insertOwner(ctx.db, 'João Conceição');
    const owners = await ctx.api().get('/api/v1/owners').query({ search: 'joao conceicao' });
    expect(owners.body.data).toHaveLength(1);
  });

  it('número no meio do nome não vira busca por telefone', async () => {
    await insertOwner(ctx.db, 'Sala 9');
    await insertOwner(ctx.db, 'Outro tutor');
    const owners = await ctx.api().get('/api/v1/owners').query({ search: 'sala 9' });
    expect(owners.body.data).toHaveLength(1);
  });

  it('o mesmo nome pode existir em espécies diferentes', async () => {
    await create('DOG', ['Mestiça']).expect(201);
    const response = await create('CAT', ['Mestiça']).expect(201);
    expect(response.body.created).toHaveLength(1);
  });

  it('valida a lista (400)', async () => {
    await create('DOG', []).expect(400);
    await create('DOG', ['  ']).expect(400);
    await create('DOG', [1]).expect(400);
    await create('DOG', 'Pug').expect(400);
    await create('DRAGON', ['Pug']).expect(400);
    await create('DOG', ['x'.repeat(81)]).expect(400);
  });

  it('o pet recebe a grafia cadastrada e só aceita raça da própria espécie', async () => {
    const owner = await insertOwner(ctx.db);
    const pet = await createPet(owner.id, { species: 'DOG', breed: 'labrador' }).expect(201);
    expect(pet.body.breed).toBe('Labrador');

    const unknown = await createPet(owner.id, { species: 'CAT', breed: 'Labrador' }).expect(422);
    expect(unknown.body.code).toBe('BREED_NOT_REGISTERED');

    // Trocar só a espécie deixaria um "gato labrador".
    const changed = await ctx
      .api()
      .patch(`/api/v1/pets/${pet.body.id}`)
      .send({ species: 'CAT' })
      .expect(422);
    expect(changed.body.code).toBe('BREED_NOT_REGISTERED');
    await ctx
      .api()
      .patch(`/api/v1/pets/${pet.body.id}`)
      .send({ species: 'CAT', breed: 'Siamês' })
      .expect(200);
  });

  it('renomear atualiza os pets; nome repetido é 409', async () => {
    const owner = await insertOwner(ctx.db);
    await create('DOG', ['Viralatinha']).expect(201);
    const pet = await createPet(owner.id, { species: 'DOG', breed: 'Viralatinha' }).expect(201);
    const { id } = await find('DOG', 'Viralatinha');

    const renamed = await ctx
      .api()
      .patch(`/api/v1/breeds/${id}`)
      .send({ name: 'Caramelo' })
      .expect(200);
    expect(renamed.body).toMatchObject({ name: 'Caramelo', petsCount: 1 });
    const updated = await ctx.api().get(`/api/v1/pets/${pet.body.id}`).expect(200);
    expect(updated.body.breed).toBe('Caramelo');

    const repeated = await ctx
      .api()
      .patch(`/api/v1/breeds/${id}`)
      .send({ name: 'pOODLE' })
      .expect(409);
    expect(repeated.body.code).toBe('BREED_ALREADY_EXISTS');
    await ctx.api().patch('/api/v1/breeds/999999').send({ name: 'X' }).expect(404);
  });

  it('não remove raça em uso (409) e remove a que está livre', async () => {
    const owner = await insertOwner(ctx.db);
    await create('DOG', ['Em Uso', 'Livre']).expect(201);
    await createPet(owner.id, { species: 'DOG', breed: 'Em Uso' }).expect(201);

    const inUse = await ctx
      .api()
      .delete(`/api/v1/breeds/${(await find('DOG', 'Em Uso')).id}`)
      .expect(409);
    expect(inUse.body).toMatchObject({ code: 'BREED_IN_USE', petsCount: 1 });

    const free = await find('DOG', 'Livre');
    await ctx.api().delete(`/api/v1/breeds/${free.id}`).expect(204);
    await ctx.api().delete(`/api/v1/breeds/${free.id}`).expect(404);
  });
});
