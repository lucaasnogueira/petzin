import type { CalendarDate } from '../../../common/domain/calendar-date';
import type { DailyRate } from '../domain/daily-rate';

export abstract class DailyRatesRepository {
  /** Do mais recente para o mais antigo. */
  abstract findAll(): Promise<DailyRate[]>;
  /** Diária vigente na data: a de maior validFrom que não seja posterior a ela. */
  abstract findEffectiveOn(date: CalendarDate): Promise<DailyRate | undefined>;
  /** Lança RATE_ALREADY_SCHEDULED se já houver um valor com a mesma vigência. */
  abstract create(data: Pick<DailyRate, 'amount' | 'validFrom'>): Promise<DailyRate>;
}
