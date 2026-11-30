/** Datas de calendário 'AAAA-MM-DD' calculadas sem horário, como na API. */

/**
 * O fuso do hotel: "hoje" é o do hotel, não o do navegador.
 * Deve coincidir com `HOTEL_TIMEZONE` da API.
 * Configurável via VITE_HOTEL_TIMEZONE; o padrão é 'America/Manaus'.
 */
const HOTEL_TIME_ZONE: string =
  (import.meta.env.VITE_HOTEL_TIMEZONE as string | undefined) ?? 'America/Manaus';

export function hotelToday(now: Date = new Date()): string {
  // en-CA formata como AAAA-MM-DD.
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: HOTEL_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

export function addDays(date: string, days: number): string {
  const [year, month, day] = date.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day + days)).toISOString().slice(0, 10);
}

export function daysBetween(from: string, to: string): number {
  const MS_PER_DAY = 86_400_000;
  return Math.round((Date.parse(to) - Date.parse(from)) / MS_PER_DAY);
}

/** "2030-06-10" → "2030-06-01" */
export function monthStart(date: string): string {
  return `${date.slice(0, 8)}01`;
}

/** Primeiro dia do mês deslocado: addMonths("2030-12-01", 1) → "2031-01-01". */
export function addMonths(date: string, months: number): string {
  const [year, month] = date.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1 + months, 1)).toISOString().slice(0, 10);
}

/** Semanas (domingo a sábado) de um mês; `null` onde o dia é de outro mês. */
export function monthWeeks(month: string): Array<Array<string | null>> {
  const first = monthStart(month);
  const daysInMonth = daysBetween(first, addMonths(first, 1));
  const leading = new Date(`${first}T00:00:00Z`).getUTCDay();
  const cells: Array<string | null> = [
    ...Array<null>(leading).fill(null),
    ...Array.from({ length: daysInMonth }, (_, index) => addDays(first, index)),
  ];
  while (cells.length % 7 !== 0) cells.push(null);
  return Array.from({ length: cells.length / 7 }, (_, week) => cells.slice(week * 7, week * 7 + 7));
}
