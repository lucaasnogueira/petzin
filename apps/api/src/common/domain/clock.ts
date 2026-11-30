import type { CalendarDate } from './calendar-date';

/**
 * Fonte única de "hoje". Isolar o relógio torna as regras dependentes de data testáveis:
 * a aplicação usa o relógio do sistema e os testes usam um dia fixo.
 */
export abstract class Clock {
  abstract today(): CalendarDate;
}
