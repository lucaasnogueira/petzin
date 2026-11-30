import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { sql } from 'drizzle-orm';
import type { App } from 'supertest/types';
import request from 'supertest';
import { AppModule } from '../../src/app.module';
import { configureApp } from '../../src/app.setup';
import { Clock } from '../../src/common/domain/clock';
import { DATABASE, type Database } from '../../src/database/database.types';
import { seedEssentials } from '../../src/database/seed';

/** "Hoje" fixo nos testes: as regras de data ficam determinísticas. */
export const TODAY = '2030-06-10';

export interface TestContext {
  app: INestApplication<App>;
  db: Database;
  api: () => ReturnType<typeof request>;
  reset: () => Promise<void>;
  close: () => Promise<void>;
}

export async function createTestApp(): Promise<TestContext> {
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
    .overrideProvider(Clock)
    .useValue({ today: () => TODAY } satisfies Clock)
    .compile();

  const app = moduleRef.createNestApplication<INestApplication<App>>({
    bodyParser: false,
    logger: ['error'],
  });
  configureApp(app);
  await app.init();

  const db = app.get<Database>(DATABASE);

  return {
    app,
    db,
    api: () => request(app.getHttpServer()),
    reset: async () => {
      await db.execute(sql`
        TRUNCATE reservation_pets, reservations, health_records, pets, owners, kennels, daily_rates
        RESTART IDENTITY CASCADE`);
      await seedEssentials(db);
    },
    close: () => app.close(),
  };
}
