import { Injectable } from '@nestjs/common';
import { desc, lte } from 'drizzle-orm';
import type { CalendarDate } from '../../../common/domain/calendar-date';
import { DatabaseContext } from '../../../database/database-context';
import { mapUniqueViolation } from '../../../database/pg-errors';
import { dailyRates } from '../../../database/schema';
import { DailyRatesRepository } from '../application/daily-rates.repository';
import type { DailyRate } from '../domain/daily-rate';
import { rateAlreadyScheduled } from '../domain/daily-rate.errors';

@Injectable()
export class DrizzleDailyRatesRepository extends DailyRatesRepository {
  constructor(private readonly database: DatabaseContext) {
    super();
  }

  findAll(): Promise<DailyRate[]> {
    return this.database.current.select().from(dailyRates).orderBy(desc(dailyRates.validFrom));
  }

  async findEffectiveOn(date: CalendarDate): Promise<DailyRate | undefined> {
    const [rate] = await this.database.current
      .select()
      .from(dailyRates)
      .where(lte(dailyRates.validFrom, date))
      .orderBy(desc(dailyRates.validFrom))
      .limit(1);
    return rate;
  }

  async create(data: Pick<DailyRate, 'amount' | 'validFrom'>): Promise<DailyRate> {
    const [created] = await mapUniqueViolation(
      this.database.current.insert(dailyRates).values(data).returning(),
      'daily_rates_valid_from_unique',
      () => rateAlreadyScheduled(data.validFrom),
    );
    return created;
  }
}
