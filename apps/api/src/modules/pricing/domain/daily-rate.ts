import type { CalendarDate } from '../../../common/domain/calendar-date';
import { fromCents, type Money, toCents } from '../../../common/domain/money';

/** Valor por canil por noite, válido a partir de uma data. */
export interface DailyRate {
  id: number;
  amount: Money;
  validFrom: CalendarDate;
  createdAt: Date;
}

/** Teto da diária: garante que o total da estadia máxima cabe em NUMERIC(10,2). */
export const MAX_DAILY_RATE = 100_000;

/** "Eu cobro um valor fixo por canil usado por dia": o total não depende de quantos pets há no canil. */
export function calculateTotal(nights: number, dailyRate: Money): Money {
  return fromCents(nights * toCents(dailyRate));
}
