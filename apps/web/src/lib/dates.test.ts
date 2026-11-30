import { addMonths, daysBetween, monthStart, monthWeeks } from './dates';

describe('dates', () => {
  it('conta os dias entre duas datas, inclusive virando o ano', () => {
    expect(daysBetween('2030-06-10', '2030-06-15')).toBe(5);
    expect(daysBetween('2030-12-31', '2031-01-01')).toBe(1);
  });

  it('navega entre meses', () => {
    expect(monthStart('2030-06-10')).toBe('2030-06-01');
    expect(addMonths('2030-12-01', 1)).toBe('2031-01-01');
    expect(addMonths('2030-01-31', 1)).toBe('2030-02-01');
  });

  it('monta as semanas do mês com os espaços das pontas', () => {
    const weeks = monthWeeks('2030-06-15');
    // 1º de junho de 2030 é um sábado.
    expect(weeks[0]).toEqual([null, null, null, null, null, null, '2030-06-01']);
    expect(weeks.at(-1)).toEqual(['2030-06-30', null, null, null, null, null, null]);
    expect(weeks.every((week) => week.length === 7)).toBe(true);
  });
});
