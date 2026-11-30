import type { Database } from '../../src/database/database.types';
import { owners, pets } from '../../src/database/schema';
import type { Species } from '../../src/modules/pets/domain/pet';

let sequence = 0;

export async function insertOwner(db: Database, name = `Tutor ${++sequence}`) {
  const [owner] = await db
    .insert(owners)
    .values({ name, phone: `9299${String(++sequence).padStart(7, '0')}` })
    .returning();
  return owner;
}

export async function insertPet(
  db: Database,
  ownerId: number,
  overrides: { name?: string; species?: Species } = {},
) {
  const [pet] = await db
    .insert(pets)
    .values({
      ownerId,
      name: overrides.name ?? `Pet ${++sequence}`,
      species: overrides.species ?? 'DOG',
    })
    .returning();
  return pet;
}

/** Tutor com N pets prontos para reservar. */
export async function insertFamily(db: Database, species: Species[] = ['DOG']) {
  const owner = await insertOwner(db);
  const family = [];
  for (const kind of species) family.push(await insertPet(db, owner.id, { species: kind }));
  return { owner, pets: family };
}
