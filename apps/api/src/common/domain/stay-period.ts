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
 * Valida o período e devolve a quantidade de diárias.
 * Diárias = noites: entrada em 10/11 e saída em 15/11 são 5 diárias.
 */
export function validateStayPeriod({ checkIn, checkOut }: StayPeriod, today: CalendarDate): number {
  const nights = daysBetween(checkIn, checkOut);

  if (nights <= 0) {
    throw new BusinessRuleError(
      'INVALID_STAY_PERIOD',
      'A data de saída deve ser posterior à data de entrada (mínimo de 1 diária).',
      { checkIn, checkOut },
    );
  }
  if (checkIn < today) {
    throw new BusinessRuleError(
      'CHECK_IN_IN_THE_PAST',
      `A data de entrada (${checkIn}) não pode ser anterior a hoje (${today}).`,
      { checkIn, today },
    );
  }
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
  return nights;
}
