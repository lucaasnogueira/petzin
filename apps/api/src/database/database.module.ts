import { Global, Inject, Module, type OnApplicationShutdown } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool, types } from 'pg';
import { TransactionRunner } from '../common/application/transaction-runner';
import type { Env } from '../config/env';
import { DatabaseContext } from './database-context';
import { DATABASE, PG_POOL } from './database.types';
import * as schema from './schema';

// O driver pg converteria DATE em objeto Date no fuso do servidor, o que desloca o dia.
// Mantemos DATE como string 'YYYY-MM-DD': é uma data de calendário, não um instante.
const PG_DATE_OID = 1082;
types.setTypeParser(PG_DATE_OID, (value: string) => value);

@Global()
@Module({
  providers: [
    {
      provide: PG_POOL,
      inject: [ConfigService],
      useFactory: (config: ConfigService<Env, true>) =>
        new Pool({ connectionString: config.get('DATABASE_URL', { infer: true }), max: 10 }),
    },
    {
      provide: DATABASE,
      inject: [PG_POOL],
      useFactory: (pool: Pool) => drizzle(pool, { schema }),
    },
    DatabaseContext,
    { provide: TransactionRunner, useExisting: DatabaseContext },
  ],
  exports: [DatabaseContext, TransactionRunner],
})
export class DatabaseModule implements OnApplicationShutdown {
  constructor(@Inject(PG_POOL) private readonly pool: Pool) {}

  async onApplicationShutdown(): Promise<void> {
    await this.pool.end();
  }
}
