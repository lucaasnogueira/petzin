import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { todayIn } from '../../common/domain/calendar-date';
import * as schema from '../schema';
import { seedEssentials, seedSampleData } from '../seed';
import { loadLocalEnv } from './load-env';

loadLocalEnv();

async function main(): Promise<void> {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) throw new Error('DATABASE_URL não definida');
  const withSampleData = process.env.SEED_SAMPLE_DATA !== 'false';
  const timeZone = process.env.HOTEL_TIMEZONE ?? 'America/Manaus';

  const pool = new Pool({ connectionString: databaseUrl, max: 1 });
  const db = drizzle(pool, { schema });
  try {
    await seedEssentials(db);
    console.log('[seed] canis e diária garantidos.');
    if (withSampleData) {
      const inserted = await seedSampleData(db, todayIn(timeZone));
      console.log(
        inserted ? '[seed] dados de exemplo inseridos.' : '[seed] dados de exemplo já existem.',
      );
    }
  } finally {
    await pool.end();
  }
}

main().catch((error: unknown) => {
  console.error('[seed] falhou:', error);
  process.exit(1);
});
