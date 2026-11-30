import { Injectable } from '@nestjs/common';
import { type CalendarDate, daysBetween } from '../../../common/domain/calendar-date';
import { Clock } from '../../../common/domain/clock';
import { BusinessRuleError } from '../../../common/domain/domain.errors';
import { type StayPeriod, validateQuotePeriod } from '../../../common/domain/stay-period';
import { KennelsRepository } from '../../kennels/application/kennels.repository';
import { PricingService } from '../../pricing/application/pricing.service';
import { calculateTotal } from '../../pricing/domain/daily-rate';
import type { Availability, Occupancy } from '../domain/availability';
import { OccupancyRepository } from './occupancy.repository';

const MAX_OCCUPANCY_RANGE_DAYS = 92;

@Injectable()
export class AvailabilityService {
  constructor(
    private readonly kennels: KennelsRepository,
    private readonly occupancies: OccupancyRepository,
    private readonly pricing: PricingService,
    private readonly clock: Clock,
  ) {}

  /** Responde "cabe?" e "quanto custa?" antes de reservar, com os mesmos limites da reserva. */
  async check({ checkIn, checkOut }: StayPeriod): Promise<Availability> {
    const nights = validateQuotePeriod({ checkIn, checkOut }, this.clock.today());
    const [totalKennels, availableKennels, rate] = await Promise.all([
      this.kennels.countActive(),
      this.kennels.findAvailable({ checkIn, checkOut }),
      this.pricing.getEffectiveRate(checkIn),
    ]);

    return {
      checkIn,
      checkOut,
      nights,
      available: availableKennels.length > 0,
      totalKennels,
      availableKennelsCount: availableKennels.length,
      availableKennels: availableKennels.map(({ id, number }) => ({ id, number })),
      dailyRate: rate.amount,
      estimatedTotal: calculateTotal(nights, rate.amount),
    };
  }

  /** Ocupação diária para o painel. */
  async occupancy(from: CalendarDate, to: CalendarDate): Promise<Occupancy> {
    const rangeDays = daysBetween(from, to);
    if (rangeDays <= 0 || rangeDays > MAX_OCCUPANCY_RANGE_DAYS) {
      throw new BusinessRuleError(
        'INVALID_DATE_RANGE',
        `"to" deve ser posterior a "from", com intervalo de no máximo ${MAX_OCCUPANCY_RANGE_DAYS} dias.`,
      );
    }

    const [totalKennels, days] = await Promise.all([
      this.kennels.countActive(),
      this.occupancies.countByDay(from, to),
    ]);

    return {
      totalKennels,
      days: days.map(({ date, occupied }) => ({
        date,
        occupied,
        available: Math.max(totalKennels - occupied, 0),
        occupancyRate: totalKennels === 0 ? 1 : Math.min(occupied / totalKennels, 1),
      })),
    };
  }
}
