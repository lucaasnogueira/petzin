import { Injectable } from '@nestjs/common';
import { and, asc, count, eq, sql, type SQL } from 'drizzle-orm';
import { offsetOf, type PageRequest, type PageSlice } from '../../../common/application/pagination';
import { containsText } from '../../../database/contains-pattern';
import { DatabaseContext } from '../../../database/database-context';
import { mapUniqueViolation } from '../../../database/pg-errors';
import { breeds } from '../../../database/schema';
import type { Species } from '../../pets/domain/pet';
import { type BreedFilter, BreedsRepository } from '../application/breeds.repository';
import type { Breed, BreedWithPetsCount } from '../domain/breed';
import { breedAlreadyExists } from '../domain/breed.errors';

const UNIQUE_NAME = 'breeds_species_lower_name_key';
const UNIQUE_EXACT_NAME = 'breeds_species_name_key';

const columns = { id: breeds.id, species: breeds.species, name: breeds.name };

// Colunas qualificadas à mão: dentro de sql`` o Drizzle não prefixa a tabela.
const petsCount = sql<number>`(
  select count(*)::int from pets p
  where p.species = "breeds"."species" and p.breed = "breeds"."name")`;

@Injectable()
export class DrizzleBreedsRepository extends BreedsRepository {
  constructor(private readonly database: DatabaseContext) {
    super();
  }

  async findPage(filter: BreedFilter & PageRequest): Promise<PageSlice<BreedWithPetsCount>> {
    const where = matches(filter);
    const [items, [{ total }]] = await Promise.all([
      this.database.current
        .select({ ...columns, petsCount })
        .from(breeds)
        .where(where)
        .orderBy(asc(breeds.name), asc(breeds.id))
        .limit(filter.pageSize)
        .offset(offsetOf(filter)),
      this.database.current.select({ total: count() }).from(breeds).where(where),
    ]);
    return { items, total };
  }

  async findById(id: number): Promise<BreedWithPetsCount | undefined> {
    const [breed] = await this.database.current
      .select({ ...columns, petsCount })
      .from(breeds)
      .where(eq(breeds.id, id));
    return breed;
  }

  async findByName(species: Species, name: string): Promise<Breed | undefined> {
    const [breed] = await this.database.current
      .select(columns)
      .from(breeds)
      .where(and(eq(breeds.species, species), sql`lower(${breeds.name}) = lower(${name})`));
    return breed;
  }

  createMissing(species: Species, names: string[]): Promise<Breed[]> {
    return this.database.current
      .insert(breeds)
      .values(names.map((name) => ({ species, name })))
      .onConflictDoNothing()
      .returning(columns);
  }

  async rename(id: number, name: string): Promise<boolean> {
    const write = this.database.current
      .update(breeds)
      .set({ name })
      .where(eq(breeds.id, id))
      .returning({ id: breeds.id });
    // As duas UNIQUE cobrem nomes iguais; o banco acusa a primeira que encontrar.
    const updated = await mapUniqueViolation(
      mapUniqueViolation(write, UNIQUE_NAME, breedAlreadyExists),
      UNIQUE_EXACT_NAME,
      breedAlreadyExists,
    );
    return updated.length > 0;
  }

  async delete(id: number): Promise<boolean> {
    const deleted = await this.database.current
      .delete(breeds)
      .where(eq(breeds.id, id))
      .returning({ id: breeds.id });
    return deleted.length > 0;
  }
}

function matches({ search, species }: BreedFilter): SQL | undefined {
  return and(
    species ? eq(breeds.species, species) : undefined,
    search ? containsText(breeds.name, search) : undefined,
  );
}
