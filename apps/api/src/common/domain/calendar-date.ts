/**
 * Datas de calendário no formato ISO 'YYYY-MM-DD'.
 *
 * Reservas trabalham com dias, não com instantes. Usar `Date` com horário introduz
 * bugs de fuso (ex.: '2025-11-10' virar 09/11 às 20h em Manaus). Por isso a API
 * trata datas como strings validadas e faz a aritmética em UTC, onde não há horário de verão.
 */
export type CalendarDate = string;

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const MS_PER_DAY = 86_400_000;

/** Aceita apenas 'YYYY-MM-DD' que represente um dia real (rejeita 2025-02-30, 2025-13-01...). */
export function isValidCalendarDate(value: unknown): value is CalendarDate {
  if (typeof value !== 'string' || !ISO_DATE_PATTERN.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function toUtcMs(date: CalendarDate): number {
  return Date.parse(`${date}T00:00:00Z`);
}

/** Diferença em dias inteiros: daysBetween('2025-11-10', '2025-11-15') === 5. */
export function daysBetween(start: CalendarDate, end: CalendarDate): number {
  return Math.round((toUtcMs(end) - toUtcMs(start)) / MS_PER_DAY);
}

export function addDays(date: CalendarDate, days: number): CalendarDate {
  return new Date(toUtcMs(date) + days * MS_PER_DAY).toISOString().slice(0, 10);
}

/** Data de "hoje" no fuso informado (o fuso do hotel, não o do servidor). */
export function todayIn(timeZone: string, now: Date = new Date()): CalendarDate {
  // en-CA formata como YYYY-MM-DD.
  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}
