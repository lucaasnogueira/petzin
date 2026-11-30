import { Injectable } from '@nestjs/common';
import { sql } from 'drizzle-orm';
import type { CalendarDate } from '../../../common/domain/calendar-date';
import { DatabaseContext } from '../../../database/database-context';
import { reservations } from '../../../database/schema';
import { type DailyOccupancy, OccupancyRepository } from '../application/occupancy.repository';

@Injectable()
export class DrizzleOccupancyRepository extends OccupancyRepository {
  constructor(private readonly database: DatabaseContext) {
    super();
  }

  async countByDay(from: CalendarDate, to: CalendarDate): Promise<DailyOccupancy[]> {
    const result = await this.database.current.execute<{ date: string; occupied: number }>(sql`
      select to_char(day, 'YYYY-MM-DD') as "date", count(r.id)::int as "occupied"
      from generate_series(${from}::date, ${to}::date - 1, interval '1 day') as day
      left join ${reservations} r
        on r.status = 'CONFIRMED' and r.check_in <= day and r.check_out > day
      group by day
      order by day`);
    return result.rows;
  }
}
