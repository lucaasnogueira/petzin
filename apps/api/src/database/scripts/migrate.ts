import { runMigrations } from '../migrations';
import { loadLocalEnv } from './load-env';

loadLocalEnv();

async function main(): Promise<void> {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) throw new Error('DATABASE_URL não definida');

  console.log('[migrate] aplicando migrations...');
  await runMigrations(databaseUrl);
  console.log('[migrate] banco atualizado.');
}

main().catch((error: unknown) => {
  console.error('[migrate] falhou:', error);
  process.exit(1);
});
