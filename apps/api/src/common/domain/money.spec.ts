import { fromCents, toCents } from './money';

describe('money', () => {
  it.each([
    ['80.00', 8000],
    ['80', 8000],
    ['80.5', 8050],
    ['0.01', 1],
    ['0.00', 0],
    ['12345678.99', 1234567899],
  ])('toCents(%s) = %d', (amount, cents) => {
    expect(toCents(amount)).toBe(cents);
  });

  it.each([
    [8000, '80.00'],
    [1, '0.01'],
    [0, '0.00'],
    [62930, '629.30'],
  ])('fromCents(%d) = %s', (cents, amount) => {
    expect(fromCents(cents)).toBe(amount);
  });

  it('rejeita entradas inválidas', () => {
    expect(() => toCents('-1.00')).toThrow();
    expect(() => toCents('1.234')).toThrow();
    expect(() => fromCents(1.5)).toThrow();
  });
});
