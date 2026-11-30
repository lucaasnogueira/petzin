import { Injectable } from '@nestjs/common';
import {
  and,
  asc,
  count,
  desc,
  eq,
  exists,
  gt,
  inArray,
  lt,
  lte,
  sql,
  type SQL,
} from 'drizzle-orm';
import { offsetOf, type PageRequest, type PageSlice } from '../../../common/application/pagination';
import type { CalendarDate } from '../../../common/domain/calendar-date';
import type { StayPeriod } from '../../../common/domain/stay-period';
import { DatabaseContext } from '../../../database/database-context';
import { overlapsPeriod } from '../../../database/overlaps-period';
import { pets, reservationPets, reservations } from '../../../database/schema';
import type { PetSummary } from '../../pets/domain/pet';
import {
  type NewReservation,
  type ReservationFilter,
  ReservationsRepository,
} from '../application/reservations.repository';
import type { PetConflict } from '../domain/pet-conflict';
import type { Reservation, ReservationDetails, ReservationPhase } from '../domain/reservation';

/** Colunas e relações que formam ReservationDetails. */
const detailsQuery = {
  columns: { ownerId: false, kennelId: false, updatedAt: false },
  with: {
    owner: { columns: { id: true, name: true, phone: true } },
    kennel: { columns: { id: true, number: true } },
    pets: {
      columns: {},
      with: { pet: { columns: { id: true, name: true, species: true, breed: true } } },
    },
  },
} as const;

@Injectable()
export class DrizzleReservationsRepository extends ReservationsRepository {
  constructor(private readonly database: DatabaseContext) {
    super();
  }

  async findPage(
    filter: ReservationFilter & PageRequest,
    today: CalendarDate,
  ): Promise<PageSlice<ReservationDetails>> {
    const where = and(
      filter.ownerId ? eq(reservations.ownerId, filter.ownerId) : undefined,
      filter.petId ? this.includesPet(filter.petId) : undefined,
      filter.from ? gt(reservations.checkOut, filter.from) : undefined,
      filter.to ? lt(reservations.checkIn, filter.to) : undefined,
      filter.phase ? isInPhase(filter.phase, today) : undefined,
    );
    const direction = filter.order === 'asc' ? asc : desc;
    const [rows, [{ total }]] = await Promise.all([
      this.database.current.query.reservations.findMany({
        ...detailsQuery,
        where,
        orderBy: [direction(reservations.checkIn), direction(reservations.id)],
        limit: filter.pageSize,
        offset: offsetOf(filter),
      }),
      this.database.current.select({ total: count() }).from(reservations).where(where),
    ]);
    return { items: rows.map(toDetails), total };
  }

  async findById(id: number): Promise<ReservationDetails | undefined> {
    const row = await this.database.current.query.reservations.findFirst({
      ...detailsQuery,
      where: eq(reservations.id, id),
    });
    return row && toDetails(row);
  }

  async findForUpdate(id: number): Promise<Reservation | undefined> {
    const [reservation] = await this.database.current
      .select({
        id: reservations.id,
        status: reservations.status,
        checkIn: reservations.checkIn,
        checkOut: reservations.checkOut,
      })
      .from(reservations)
      .where(eq(reservations.id, id))
      .for('update');
    return reservation;
  }

  findPetConflicts(petIds: number[], period: StayPeriod): Promise<PetConflict[]> {
    return this.database.current
      .select({
        petId: reservationPets.petId,
        petName: pets.name,
        reservationId: reservations.id,
        checkIn: reservations.checkIn,
        checkOut: reservations.checkOut,
      })
      .from(reservationPets)
      .innerJoin(reservations, eq(reservations.id, reservationPets.reservationId))
      .innerJoin(pets, eq(pets.id, reservationPets.petId))
      .where(and(inArray(reservationPets.petId, petIds), overlapsPeriod(period)));
  }

  async create({ petIds, ...data }: NewReservation): Promise<number> {
    const [{ id }] = await this.database.current
      .insert(reservations)
      .values(data)
      .returning({ id: reservations.id });
    await this.database.current
      .insert(reservationPets)
      .values(petIds.map((petId) => ({ reservationId: id, petId, ownerId: data.ownerId })));
    return id;
  }

  async markCancelled(id: number): Promise<void> {
    await this.database.current
      .update(reservations)
      .set({ status: 'CANCELLED', cancelledAt: new Date() })
      .where(eq(reservations.id, id));
  }

  private includesPet(petId: number): SQL {
    return exists(
      this.database.current
        .select({ one: sql`1` })
        .from(reservationPets)
        .where(
          and(eq(reservationPets.reservationId, reservations.id), eq(reservationPets.petId, petId)),
        ),
    );
  }
}

/** Versão em SQL de `reservationPhase`, para filtrar e paginar no banco. */
function isInPhase(phase: ReservationPhase, today: CalendarDate): SQL | undefined {
  const confirmed = eq(reservations.status, 'CONFIRMED');
  switch (phase) {
    case 'CANCELLED':
      return eq(reservations.status, 'CANCELLED');
    case 'UPCOMING':
      return and(confirmed, gt(reservations.checkIn, today));
    case 'IN_PROGRESS':
      return and(confirmed, lte(reservations.checkIn, today), gt(reservations.checkOut, today));
    case 'FINISHED':
      return and(confirmed, lte(reservations.checkOut, today));
  }
}

type DetailsRow = Omit<ReservationDetails, 'pets'> & { pets: Array<{ pet: PetSummary }> };

function toDetails(row: DetailsRow): ReservationDetails {
  return {
    ...row,
    pets: row.pets.map(({ pet }) => pet).sort((a, b) => a.name.localeCompare(b.name)),
  };
}
