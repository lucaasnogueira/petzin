import { Injectable } from '@nestjs/common';
import { asc, count, eq, ilike, or, sql, type SQL } from 'drizzle-orm';
import { offsetOf, type PageRequest, type PageSlice } from '../../../common/application/pagination';
import { containsPattern, containsText } from '../../../database/contains-pattern';
import { DatabaseContext } from '../../../database/database-context';
import { mapUniqueViolation } from '../../../database/pg-errors';
import { owners, pets } from '../../../database/schema';
import {
  type OwnerData,
  type OwnerFilter,
  OwnersRepository,
} from '../application/owners.repository';
import type { Owner, OwnerDetails, OwnerWithPetsCount } from '../domain/owner';
import { emailAlreadyInUse } from '../domain/owner.errors';

const EMAIL_CONSTRAINT = 'owners_email_unique';

// Colunas qualificadas à mão: dentro de sql`` o Drizzle não prefixa a tabela,
// e "id" seria resolvido para pets.id na subconsulta.
const petsCount = sql<number>`(select count(*)::int from pets p where p.owner_id = "owners"."id")`;

@Injectable()
export class DrizzleOwnersRepository extends OwnersRepository {
  constructor(private readonly database: DatabaseContext) {
    super();
  }

  async findPage(filter: OwnerFilter & PageRequest): Promise<PageSlice<OwnerWithPetsCount>> {
    const where = matches(filter.search);
    const [rows, [{ total }]] = await Promise.all([
      this.database.current
        .select({ owner: owners, petsCount })
        .from(owners)
        .where(where)
        .orderBy(asc(owners.name), asc(owners.id))
        .limit(filter.pageSize)
        .offset(offsetOf(filter)),
      this.database.current.select({ total: count() }).from(owners).where(where),
    ]);
    return { items: rows.map((row) => ({ ...row.owner, petsCount: row.petsCount })), total };
  }

  async findById(id: number): Promise<OwnerDetails | undefined> {
    const owner = await this.database.current.query.owners.findFirst({
      where: eq(owners.id, id),
      with: {
        pets: {
          columns: { id: true, name: true, species: true, breed: true },
          orderBy: [asc(pets.name)],
        },
      },
    });
    return owner && { ...owner, petsCount: owner.pets.length };
  }

  async exists(id: number): Promise<boolean> {
    const rows = await this.database.current
      .select({ id: owners.id })
      .from(owners)
      .where(eq(owners.id, id));
    return rows.length > 0;
  }

  async countPets(id: number): Promise<number> {
    const [{ total }] = await this.database.current
      .select({ total: count() })
      .from(pets)
      .where(eq(pets.ownerId, id));
    return total;
  }

  async create(data: OwnerData): Promise<Owner> {
    const [created] = await mapUniqueViolation(
      this.database.current.insert(owners).values(data).returning(),
      EMAIL_CONSTRAINT,
      emailAlreadyInUse,
    );
    return created;
  }

  async update(id: number, changes: Partial<OwnerData>): Promise<boolean> {
    const updated = await mapUniqueViolation(
      this.database.current
        .update(owners)
        .set(changes)
        .where(eq(owners.id, id))
        .returning({ id: owners.id }),
      EMAIL_CONSTRAINT,
      emailAlreadyInUse,
    );
    return updated.length > 0;
  }

  async delete(id: number): Promise<boolean> {
    const deleted = await this.database.current
      .delete(owners)
      .where(eq(owners.id, id))
      .returning({ id: owners.id });
    return deleted.length > 0;
  }
}

function matches(search?: string): SQL | undefined {
  if (!search) return undefined;
  // Telefone só quando o termo parece um telefone: "Ana 2" não deve trazer todo número com 2.
  const digits = /^[\d\s()+-]+$/.test(search) ? search.replace(/\D/g, '') : '';
  return or(
    containsText(owners.name, search),
    ilike(owners.email, containsPattern(search)),
    digits ? ilike(owners.phone, containsPattern(digits)) : undefined,
  );
}
