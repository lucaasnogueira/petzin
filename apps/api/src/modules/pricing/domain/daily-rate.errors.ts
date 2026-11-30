import type { CalendarDate } from '../../../common/domain/calendar-date';
import { BusinessRuleError, ConflictError } from '../../../common/domain/domain.errors';

export const dailyRateNotConfigured = (date: CalendarDate) =>
  new BusinessRuleError(
    'DAILY_RATE_NOT_CONFIGURED',
    `Não há valor de diária configurado para ${date}.`,
  );

export const rateInThePast = () =>
  new BusinessRuleError(
    'RATE_IN_THE_PAST',
    'Não é possível alterar o preço de datas passadas; use uma vigência a partir de hoje.',
  );

export const rateAlreadyScheduled = (validFrom: CalendarDate) =>
  new ConflictError(
    'RATE_ALREADY_SCHEDULED',
    `Já existe um valor de diária com vigência em ${validFrom}.`,
  );
