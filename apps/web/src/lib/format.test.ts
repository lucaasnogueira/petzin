import { addDays, hotelToday } from './dates';
import {
  formatDate,
  formatDayMonth,
  formatMoney,
  formatPhone,
  formatWeekday,
  pluralize,
} from './format';

describe('format', () => {
  it('formata datas de calendário sem deslocamento de fuso', () => {
    expect(formatDate('2030-01-01')).toBe('01/01/2030');
    expect(formatDate(null)).toBe('—');
    expect(formatDayMonth('2030-01-02')).toBe('02/01');
    expect(formatWeekday('2030-06-10')).toBe('seg');
  });

  it('formata dinheiro em reais a partir da string decimal da API', () => {
    expect(formatMoney('400.00').replace(/\s/g, ' ')).toBe('R$ 400,00');
    expect(formatMoney('1234.5').replace(/\s/g, ' ')).toBe('R$ 1.234,50');
  });

  it.each([
    ['11999999999', '(11) 99999-9999'],
    ['1133334444', '(11) 3333-4444'],
    ['5511999999999', '+55 (11) 99999-9999'],
    ['559233334444', '+55 (92) 3333-4444'],
    ['123', '123'],
  ])('formata telefone %s', (input, expected) => {
    expect(formatPhone(input)).toBe(expected);
  });

  it('pluraliza', () => {
    expect(pluralize(1, 'diária', 'diárias')).toBe('1 diária');
    expect(pluralize(5, 'diária', 'diárias')).toBe('5 diárias');
  });
});

describe('dates', () => {
  it('soma e subtrai dias atravessando meses e anos', () => {
    expect(addDays('2030-12-31', 1)).toBe('2031-01-01');
    expect(addDays('2032-03-01', -1)).toBe('2032-02-29');
  });

  it('"hoje" é o dia no fuso do hotel (UTC-4), não no do navegador', () => {
    expect(hotelToday(new Date('2030-06-11T03:59:00Z'))).toBe('2030-06-10');
    expect(hotelToday(new Date('2030-06-11T04:00:00Z'))).toBe('2030-06-11');
  });
});
