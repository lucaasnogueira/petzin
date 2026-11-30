import type { CalendarDate } from '../../../common/domain/calendar-date';
import type { Money } from '../../../common/domain/money';
import type { StayPeriod } from '../../../common/domain/stay-period';
import type { Kennel } from '../../kennels/domain/kennel';

export interface Availability extends StayPeriod {
  nights: number;
  available: boolean;
  totalKennels: number;
  availableKennelsCount: number;
  availableKennels: Array<Pick<Kennel, 'id' | 'number'>>;
  dailyRate: Money;
  estimatedTotal: Money;
}

export interface Occupancy {
  totalKennels: number;
  days: Array<{
    date: CalendarDate;
    occupied: number;
    available: number;
    /** De 0 a 1. */
    occupancyRate: number;
  }>;
}
