import { addDays, type CalendarDate, daysBetween } from './calendar-date';
import { BusinessRuleError } from './domain.errors';

/** Intervalo semiaberto [checkIn, checkOut): o dia da saída não é ocupado nem cobrado. */
export interface StayPeriod {
  checkIn: CalendarDate;
  checkOut: CalendarDate;
}

export const STAY_LIMITS = {
  /** Premissa: estadias muito longas são tratadas fora do sistema. */
  maxNights: 90,
  /** Premissa: a agenda abre com até 1 ano de antecedência. */
  maxDaysInAdvance: 365,
} as const;

/**
 * Valida o período de uma reserva e devolve a quantidade de diárias.
 * Diárias = noites: entrada em 10/11 e saída em 15/11 são 5 diárias.
 */
export function validateStayPeriod(period: StayPeriod, today: CalendarDate): number {
  const nights = countNights(period);
  if (period.checkIn < today) {
    throw new BusinessRuleError(
      'CHECK_IN_IN_THE_PAST',
      `A data de entrada (${period.checkIn}) não pode ser anterior a hoje (${today}).`,
      { checkIn: period.checkIn, today },
    );
  }
  ensureWithinLimits(period, nights, today);
  return nights;
}

/**
 * Consultar disponibilidade aceita datas passadas, mas respeita os mesmos limites da reserva:
 * o sistema não cota uma estadia que não pode ser reservada.
 */
export function validateQuotePeriod(period: StayPeriod, today: CalendarDate): number {
  const nights = countNights(period);
  ensureWithinLimits(period, nights, today);
  return nights;
}

function countNights({ checkIn, checkOut }: StayPeriod): number {
  const nights = daysBetween(checkIn, checkOut);
  if (nights <= 0) {
    throw new BusinessRuleError(
      'INVALID_STAY_PERIOD',
      'A data de saída deve ser posterior à data de entrada (mínimo de 1 diária).',
      { checkIn, checkOut },
    );
  }
  return nights;
}

function ensureWithinLimits({ checkIn }: StayPeriod, nights: number, today: CalendarDate): void {
  if (checkIn > addDays(today, STAY_LIMITS.maxDaysInAdvance)) {
    throw new BusinessRuleError(
      'CHECK_IN_TOO_FAR',
      `Reservas podem ser feitas com até ${STAY_LIMITS.maxDaysInAdvance} dias de antecedência.`,
    );
  }
  if (nights > STAY_LIMITS.maxNights) {
    throw new BusinessRuleError(
      'STAY_TOO_LONG',
      `A estadia máxima é de ${STAY_LIMITS.maxNights} diárias.`,
      { nights },
    );
  }
}
