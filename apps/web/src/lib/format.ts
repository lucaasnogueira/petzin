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

const longDate = new Intl.DateTimeFormat('pt-BR', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  timeZone: 'UTC',
});

/** "2030-06-10" → "Segunda-feira, 10 de junho" */
export function formatLongDate(date: string): string {
  const text = longDate.format(new Date(`${date}T00:00:00Z`));
  return text.charAt(0).toUpperCase() + text.slice(1);
}

const monthTitle = new Intl.DateTimeFormat('pt-BR', {
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

/** "2030-06-01" → "junho de 2030" */
export function formatMonth(date: string): string {
  return monthTitle.format(new Date(`${date}T00:00:00Z`));
}

const MONTHS = 'jan fev mar abr mai jun jul ago set out nov dez'.split(' ');

/** "2030-06-01" → "1 jun" */
export function formatDayShortMonth(date: string): string {
  const [, month, day] = date.split('-').map(Number);
  return `${day} ${MONTHS[month - 1]}`;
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

/** "Mariana de Souza" → "MS" */
export function initials(name: string): string {
  const words = name.trim().split(/\s+/);
  const last = words.length > 1 ? words[words.length - 1] : '';
  return [words[0], last]
    .map((word) => word.charAt(0))
    .join('')
    .toUpperCase();
}

/** Idade em anos ou, no primeiro ano, em meses: "5 anos", "8 meses". */
export function formatAge(birthDate: string, today: string): string {
  const [birthYear, birthMonth, birthDay] = birthDate.split('-').map(Number);
  const [year, month, day] = today.split('-').map(Number);
  const months = (year - birthYear) * 12 + (month - birthMonth) - (day < birthDay ? 1 : 0);
  if (months < 1) return 'menos de 1 mês';
  if (months < 12) return pluralize(months, 'mês', 'meses');
  return pluralize(Math.floor(months / 12), 'ano', 'anos');
}
