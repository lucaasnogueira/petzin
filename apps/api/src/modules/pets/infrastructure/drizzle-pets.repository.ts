import { Injectable } from '@nestjs/common';
import { and, asc, count, countDistinct, eq, gt, inArray, ne, or, type SQL } from 'drizzle-orm';
import { alias } from 'drizzle-orm/pg-core';
import { offsetOf, type PageRequest, type PageSlice } from '../../../common/application/pagination';
import type { CalendarDate } from '../../../common/domain/calendar-date';
import { containsText } from '../../../database/contains-pattern';
import { DatabaseContext } from '../../../database/database-context';
import { owners, pets, reservationPets, reservations } from '../../../database/schema';
import {
  type PetChanges,
  type PetData,
  type PetFilter,
  PetsRepository,
} from '../application/pets.repository';
import type { PetDetails, PetForStay } from '../domain/pet';

const detailColumns = {
  id: pets.id,
  name: pets.name,
  species: pets.species,
  breed: pets.breed,
  birthDate: pets.birthDate,
  notes: pets.notes,
  owner: { id: owners.id, name: owners.name, phone: owners.phone },
  createdAt: pets.createdAt,
  updatedAt: pets.updatedAt,
};

@Injectable()
export class DrizzlePetsRepository extends PetsRepository {
  constructor(private readonly database: DatabaseContext) {
    super();
  }

  async findPage(filter: PetFilter & PageRequest): Promise<PageSlice<PetDetails>> {
    const where = matches(filter);
    const [items, [{ total }]] = await Promise.all([
      this.selectDetails()
        .where(where)
        .orderBy(asc(pets.name), asc(pets.id))
        .limit(filter.pageSize)
        .offset(offsetOf(filter)),
      this.database.current
        .select({ total: count() })
        .from(pets)
        .innerJoin(owners, eq(owners.id, pets.ownerId))
        .where(where),
    ]);
    return { items, total };
  }

  async findById(id: number): Promise<PetDetails | undefined> {
    const [pet] = await this.selectDetails().where(eq(pets.id, id));
    return pet;
  }

  findForStay(ids: number[]): Promise<PetForStay[]> {
    return this.database.current
      .select({ id: pets.id, name: pets.name, species: pets.species, ownerId: pets.ownerId })
      .from(pets)
      .where(inArray(pets.id, ids));
  }

  async exists(id: number): Promise<boolean> {
    const rows = await this.database.current
      .select({ id: pets.id })
      .from(pets)
      .where(eq(pets.id, id));
    return rows.length > 0;
  }

  async countReservations(id: number): Promise<number> {
    const [{ total }] = await this.database.current
      .select({ total: count() })
      .from(reservationPets)
      .where(eq(reservationPets.petId, id));
    return total;
  }

  async countUnfinishedSharedStays(id: number, today: CalendarDate): Promise<number> {
    const companions = alias(reservationPets, 'companions');
    const [{ total }] = await this.database.current
      .select({ total: countDistinct(reservations.id) })
      .from(reservationPets)
      .innerJoin(reservations, eq(reservations.id, reservationPets.reservationId))
      .innerJoin(
        companions,
        and(eq(companions.reservationId, reservations.id), ne(companions.petId, id)),
      )
      .where(
        and(
          eq(reservationPets.petId, id),
          eq(reservations.status, 'CONFIRMED'),
          gt(reservations.checkOut, today),
        ),
      );
    return total;
  }

  async create(data: PetData): Promise<number> {
    const [{ id }] = await this.database.current
      .insert(pets)
      .values(data)
      .returning({ id: pets.id });
    return id;
  }

  async update(id: number, changes: PetChanges): Promise<boolean> {
    const updated = await this.database.current
      .update(pets)
      .set(changes)
      .where(eq(pets.id, id))
      .returning({ id: pets.id });
    return updated.length > 0;
  }

  async delete(id: number): Promise<boolean> {
    const deleted = await this.database.current
      .delete(pets)
      .where(eq(pets.id, id))
      .returning({ id: pets.id });
    return deleted.length > 0;
  }

  private selectDetails() {
    return this.database.current
      .select(detailColumns)
      .from(pets)
      .innerJoin(owners, eq(owners.id, pets.ownerId))
      .$dynamic();
  }
}

function matches({ search, ownerId, species }: PetFilter): SQL | undefined {
  return and(
    ownerId ? eq(pets.ownerId, ownerId) : undefined,
    species ? eq(pets.species, species) : undefined,
    search
      ? or(
          containsText(pets.name, search),
          containsText(pets.breed, search),
          containsText(owners.name, search),
        )
      : undefined,
  );
}
