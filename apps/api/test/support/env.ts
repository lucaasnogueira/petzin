/** Os testes sempre usam um banco separado; nunca o banco de desenvolvimento. */
export const TEST_DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://postgres:postgres@localhost:5432/petzin_test';

process.env.NODE_ENV = 'test';
process.env.DATABASE_URL = TEST_DATABASE_URL;
process.env.HOTEL_TIMEZONE = 'America/Manaus';
