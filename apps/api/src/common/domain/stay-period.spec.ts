import { BusinessRuleError } from './domain.errors';
import { STAY_LIMITS, validateQuotePeriod, validateStayPeriod } from './stay-period';

const TODAY = '2030-06-10';

function expectRuleError(fn: () => unknown, code: string): void {
  try {
    fn();
  } catch (error) {
    expect(error).toBeInstanceOf(BusinessRuleError);
    expect((error as BusinessRuleError).code).toBe(code);
    return;
  }
  throw new Error(`Esperava BusinessRuleError ${code}, mas nada foi lançado`);
}

describe('validateStayPeriod', () => {
  it('conta diárias como noites: entrada 10, saída 15 = 5 diárias', () => {
    expect(validateStayPeriod({ checkIn: '2030-06-10', checkOut: '2030-06-15' }, TODAY)).toBe(5);
  });

  it('aceita entrada hoje com 1 diária', () => {
    expect(validateStayPeriod({ checkIn: TODAY, checkOut: '2030-06-11' }, TODAY)).toBe(1);
  });

  it('atravessa a virada de ano e fevereiro bissexto corretamente', () => {
    expect(
      validateStayPeriod({ checkIn: '2031-12-30', checkOut: '2032-01-02' }, '2031-12-01'),
    ).toBe(3);
    expect(
      validateStayPeriod({ checkIn: '2032-02-28', checkOut: '2032-03-01' }, '2032-02-01'),
    ).toBe(2);
  });

  it('rejeita saída no mesmo dia da entrada', () => {
    expectRuleError(
      () => validateStayPeriod({ checkIn: '2030-06-12', checkOut: '2030-06-12' }, TODAY),
      'INVALID_STAY_PERIOD',
    );
  });

  it('rejeita saída anterior à entrada', () => {
    expectRuleError(
      () => validateStayPeriod({ checkIn: '2030-06-15', checkOut: '2030-06-12' }, TODAY),
      'INVALID_STAY_PERIOD',
    );
  });

  it('rejeita entrada no passado', () => {
    expectRuleError(
      () => validateStayPeriod({ checkIn: '2030-06-09', checkOut: '2030-06-12' }, TODAY),
      'CHECK_IN_IN_THE_PAST',
    );
  });

  it(`rejeita estadia acima de ${STAY_LIMITS.maxNights} diárias`, () => {
    expectRuleError(
      () => validateStayPeriod({ checkIn: '2030-06-10', checkOut: '2030-09-09' }, TODAY),
      'STAY_TOO_LONG',
    );
  });

  it(`rejeita entrada a mais de ${STAY_LIMITS.maxDaysInAdvance} dias`, () => {
    expectRuleError(
      () => validateStayPeriod({ checkIn: '2031-06-11', checkOut: '2031-06-12' }, TODAY),
      'CHECK_IN_TOO_FAR',
    );
  });
});

describe('validateQuotePeriod', () => {
  it('aceita consultar o passado', () => {
    expect(validateQuotePeriod({ checkIn: '2030-06-01', checkOut: '2030-06-04' }, TODAY)).toBe(3);
  });

  it('não cota o que a reserva recusaria por duração ou antecedência', () => {
    expectRuleError(
      () => validateQuotePeriod({ checkIn: '2030-06-11', checkOut: '2030-12-31' }, TODAY),
      'STAY_TOO_LONG',
    );
    expectRuleError(
      () => validateQuotePeriod({ checkIn: '2032-01-01', checkOut: '2032-01-02' }, TODAY),
      'CHECK_IN_TOO_FAR',
    );
    expectRuleError(
      () => validateQuotePeriod({ checkIn: '2030-06-12', checkOut: '2030-06-12' }, TODAY),
      'INVALID_STAY_PERIOD',
    );
  });
});
