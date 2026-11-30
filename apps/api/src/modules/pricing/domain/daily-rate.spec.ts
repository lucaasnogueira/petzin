import { STAY_LIMITS } from '../../../common/domain/stay-period';
import { calculateTotal, MAX_DAILY_RATE } from './daily-rate';

describe('calculateTotal', () => {
  it('multiplica diárias pelo valor por canil', () => {
    expect(calculateTotal(5, '70.00')).toBe('350.00');
  });

  it('não sofre com ponto flutuante', () => {
    // 3 × 0.10 em float daria 0.30000000000000004
    expect(calculateTotal(3, '0.10')).toBe('0.30');
    expect(calculateTotal(7, '89.90')).toBe('629.30');
  });

  it('o maior total possível cabe em NUMERIC(10,2)', () => {
    expect(STAY_LIMITS.maxNights * MAX_DAILY_RATE).toBeLessThan(10 ** 8);
  });
});
