import { Injectable } from '@nestjs/common';
import { and, asc, count, eq, gt, notExists, sql, type SQL } from 'drizzle-orm';
import type { CalendarDate } from '../../../common/domain/calendar-date';
import type { StayPeriod } from '../../../common/domain/stay-period';
import { DatabaseContext } from '../../../database/database-context';
import { overlapsPeriod } from '../../../database/overlaps-period';
import { kennels, reservations } from '../../../database/schema';
import { KennelsRepository } from '../application/kennels.repository';
import type { Kennel, KennelOccupancy } from '../domain/kennel';

/** Chave do advisory lock da agenda: um número arbitrário, único na aplicação. */
const SCHEDULE_LOCK_KEY = 15_001;

const kennelColumns = { id: kennels.id, number: kennels.number, active: kennels.active };

@Injectable()
export class DrizzleKennelsRepository extends KennelsRepository {
  constructor(private readonly database: DatabaseContext) {
    super();
  }

  findAllWithOccupancy(today: CalendarDate): Promise<KennelOccupancy[]> {
    return this.selectOccupancy(today);
  }

  async findWithOccupancy(id: number, today: CalendarDate): Promise<KennelOccupancy | undefined> {
    const [kennel] = await this.selectOccupancy(today, eq(kennels.id, id));
    return kennel;
  }

  async findById(id: number): Promise<Kennel | undefined> {
    const [kennel] = await this.database.current
      .select(kennelColumns)
      .from(kennels)
      .where(eq(kennels.id, id));
    return kennel;
  }

  findAvailable(period: StayPeriod): Promise<Kennel[]> {
    const overlapping = this.database.current
      .select({ one: sql`1` })
      .from(reservations)
      .where(and(eq(reservations.kennelId, kennels.id), overlapsPeriod(period)));
    return this.database.current
      .select(kennelColumns)
      .from(kennels)
      .where(and(eq(kennels.active, true), notExists(overlapping)))
      .orderBy(asc(kennels.number));
  }

  async countActive(): Promise<number> {
    const [{ total }] = await this.database.current
      .select({ total: count() })
      .from(kennels)
      .where(eq(kennels.active, true));
    return total;
  }

  async countUnfinishedReservations(id: number, today: CalendarDate): Promise<number> {
    const [{ total }] = await this.database.current
      .select({ total: count() })
      .from(reservations)
      .where(
        and(
          eq(reservations.kennelId, id),
          eq(reservations.status, 'CONFIRMED'),
          gt(reservations.checkOut, today),
        ),
      );
    return total;
  }

  async setActive(id: number, active: boolean): Promise<void> {
    await this.database.current.update(kennels).set({ active }).where(eq(kennels.id, id));
  }

  async lockSchedule(): Promise<void> {
    await this.database.current.execute(sql`select pg_advisory_xact_lock(${SCHEDULE_LOCK_KEY})`);
  }

  private async selectOccupancy(today: CalendarDate, where?: SQL): Promise<KennelOccupancy[]> {
    // Em subconsultas com sql``, o Drizzle não qualifica as colunas com a tabela; sem o
    // prefixo explícito, "id" seria resolvido para reservations.id.
    const currentReservationId = sql<number | null>`(
      select r.id from reservations r
      where r.kennel_id = "kennels"."id"
        and r.status = 'CONFIRMED'
        and r.check_in <= ${today}
        and r.check_out > ${today}
      limit 1)`;
    const rows = await this.database.current
      .select({ ...kennelColumns, currentReservationId })
      .from(kennels)
      .where(where)
      .orderBy(asc(kennels.number));
    return rows.map((row) => ({ ...row, occupiedToday: row.currentReservationId !== null }));
  }
}
