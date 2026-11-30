/** Datas de calendário 'AAAA-MM-DD' calculadas sem horário, como na API. */

/** O fuso do hotel: "hoje" é o do hotel, não o do navegador. Igual ao HOTEL_TIMEZONE da API. */
const HOTEL_TIME_ZONE = 'America/Manaus';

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
