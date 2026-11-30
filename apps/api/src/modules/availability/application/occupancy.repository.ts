import type { CalendarDate } from '../../../common/domain/calendar-date';

export interface DailyOccupancy {
  date: CalendarDate;
  occupied: number;
}

export abstract class OccupancyRepository {
  /** Quantos canis têm reserva confirmada em cada dia de [from, to). */
  abstract countByDay(from: CalendarDate, to: CalendarDate): Promise<DailyOccupancy[]>;
}
