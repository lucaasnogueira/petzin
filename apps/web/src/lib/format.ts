const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

/** "400.00" → "R$ 400,00". O valor chega como string decimal para não perder precisão. */
export function formatMoney(amount: string): string {
  return currency.format(Number(amount));
}

/** "2030-06-10" → "10/06/2030", sem passar por Date (evita deslocamento de fuso). */
export function formatDate(date: string | null): string {
  if (!date) return '—';
  const [year, month, day] = date.split('-');
  return `${day}/${month}/${year}`;
}

/** "2030-06-10" → "10/06" */
export function formatDayMonth(date: string): string {
  const [, month, day] = date.split('-');
  return `${day}/${month}`;
}

const WEEKDAYS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];

/** "2030-06-10" → "seg" */
export function formatWeekday(date: string): string {
  return WEEKDAYS[new Date(`${date}T00:00:00Z`).getUTCDay()];
}

const COUNTRY_CODE = '55';

/** "11999999999" → "(11) 99999-9999"; "551133334444" → "+55 (11) 3333-4444". */
export function formatPhone(digits: string): string {
  if (digits.length > 11 && digits.startsWith(COUNTRY_CODE)) {
    return `+${COUNTRY_CODE} ${formatPhone(digits.slice(COUNTRY_CODE.length))}`;
  }
  if (digits.length !== 10 && digits.length !== 11) return digits;
  const prefixEnd = digits.length - 4;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, prefixEnd)}-${digits.slice(prefixEnd)}`;
}

export function pluralize(count: number, singular: string, plural: string): string {
  return `${count} ${count === 1 ? singular : plural}`;
}

/** "Rex e Bolinha" */
export function joinNames(items: Array<{ name: string }>): string {
  return items.map((item) => item.name).join(' e ');
}
