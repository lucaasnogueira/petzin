import { addDays, daysBetween, isValidCalendarDate, todayIn } from './calendar-date';

describe('calendar-date', () => {
  it.each(['2030-01-31', '2032-02-29', '1999-12-31'])('aceita a data real %s', (value) => {
    expect(isValidCalendarDate(value)).toBe(true);
  });

  it.each([
    '2030-02-30',
    '2031-02-29',
    '2030-13-01',
    '2030-1-5',
    '10/11/2030',
    '2030-11-10T00:00:00Z',
    '',
    20301110,
    null,
  ])('rejeita %p', (value) => {
    expect(isValidCalendarDate(value)).toBe(false);
  });

  it('calcula diferença e soma de dias sem efeito de fuso ou horário de verão', () => {
    expect(daysBetween('2030-03-01', '2030-02-27')).toBe(-2);
    expect(daysBetween('2030-10-01', '2030-11-01')).toBe(31);
    expect(addDays('2030-12-31', 1)).toBe('2031-01-01');
    expect(addDays('2032-03-01', -1)).toBe('2032-02-29');
  });

  it('calcula "hoje" no fuso do hotel, não no do servidor', () => {
    // 02:30 UTC de 01/12 ainda é 30/11 em Manaus (UTC-4).
    const instant = new Date('2030-12-01T02:30:00Z');
    expect(todayIn('America/Manaus', instant)).toBe('2030-11-30');
    expect(todayIn('UTC', instant)).toBe('2030-12-01');
  });
});
