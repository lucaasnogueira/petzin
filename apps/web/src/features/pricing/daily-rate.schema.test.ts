import { dailyRateSchema } from './daily-rate.schema';

describe('dailyRateSchema', () => {
  const parse = (amount: string) => dailyRateSchema.safeParse({ amount, validFrom: '2099-01-01' });

  it.each([
    ['90', 90],
    ['89,90', 89.9],
    ['89.9', 89.9],
  ])('aceita %s', (amount, expected) => {
    expect(parse(amount).data?.amount).toBe(expected);
  });

  it.each(['', '0', '-5', '1.234', 'abc', '100001'])('rejeita "%s"', (amount) => {
    expect(parse(amount).success).toBe(false);
  });

  it('rejeita vigência no passado', () => {
    expect(dailyRateSchema.safeParse({ amount: '90', validFrom: '2020-01-01' }).success).toBe(
      false,
    );
  });
});
