import { Injectable } from '@nestjs/common';
import type { CalendarDate } from '../../../common/domain/calendar-date';
import { Clock } from '../../../common/domain/clock';
import type { DailyRate } from '../domain/daily-rate';
import { dailyRateNotConfigured, rateInThePast } from '../domain/daily-rate.errors';
import { DailyRatesRepository } from './daily-rates.repository';

@Injectable()
export class PricingService {
  constructor(
    private readonly dailyRates: DailyRatesRepository,
    private readonly clock: Clock,
  ) {}

  list(): Promise<DailyRate[]> {
    return this.dailyRates.findAll();
  }

  /** Diária aplicada a uma estadia: a vigente na data de entrada (padrão: hoje). */
  async getEffectiveRate(date: CalendarDate = this.clock.today()): Promise<DailyRate> {
    const rate = await this.dailyRates.findEffectiveOn(date);
    if (!rate) throw dailyRateNotConfigured(date);
    return rate;
  }

  async schedule(data: Pick<DailyRate, 'amount' | 'validFrom'>): Promise<DailyRate> {
    if (data.validFrom < this.clock.today()) throw rateInThePast();
    return this.dailyRates.create(data);
  }
}
