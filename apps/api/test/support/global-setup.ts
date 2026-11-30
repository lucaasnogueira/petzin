import { Client } from 'pg';
import { runMigrations } from '../../src/database/migrations';
import { TEST_DATABASE_URL } from './env';

/**
 * Prepara o banco de testes uma vez por execução: cria o database se não existir
 * (ex.: no Postgres do docker-compose), recria o schema do zero e aplica as migrations.
 */
export default async function globalSetup(): Promise<void> {
  await ensureDatabaseExists(TEST_DATABASE_URL);

  const client = new Client({ connectionString: TEST_DATABASE_URL });
  await client.connect();
  try {
    await client.query(
      'DROP SCHEMA IF EXISTS public CASCADE; DROP SCHEMA IF EXISTS drizzle CASCADE;',
    );
    await client.query('CREATE SCHEMA public;');
  } finally {
    await client.end();
  }
  await runMigrations(TEST_DATABASE_URL);
}

async function ensureDatabaseExists(databaseUrl: string): Promise<void> {
  const url = new URL(databaseUrl);
  const databaseName = decodeURIComponent(url.pathname.slice(1));
  if (!/^[\w-]+$/.test(databaseName)) {
    throw new Error(`Nome de banco de testes inválido: ${databaseName}`);
  }
  url.pathname = '/postgres';

  const admin = new Client({ connectionString: url.toString() });
  await admin.connect();
  try {
    const { rowCount } = await admin.query('SELECT 1 FROM pg_database WHERE datname = $1', [
      databaseName,
    ]);
    if (!rowCount) await admin.query(`CREATE DATABASE "${databaseName}"`);
  } finally {
    await admin.end();
  }
}
