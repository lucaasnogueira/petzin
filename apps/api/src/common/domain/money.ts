/**
 * Valores monetários trafegam como string decimal ("80.00"), exatamente como o PostgreSQL
 * os guarda em NUMERIC(10,2). Cálculos são feitos em centavos (inteiros) para evitar
 * erros de ponto flutuante (0.1 + 0.2 !== 0.3).
 */
export type Money = string;

export function toCents(amount: Money): number {
  if (!/^\d+(\.\d{1,2})?$/.test(amount)) throw new Error(`Valor monetário inválido: ${amount}`);
  const [units, fraction = ''] = amount.split('.');
  return Number(units) * 100 + Number(fraction.padEnd(2, '0'));
}

export function fromCents(cents: number): Money {
  if (!Number.isInteger(cents) || cents < 0) throw new Error(`Centavos inválidos: ${cents}`);
  const units = Math.floor(cents / 100);
  const fraction = String(cents % 100).padStart(2, '0');
  return `${units}.${fraction}`;
}
