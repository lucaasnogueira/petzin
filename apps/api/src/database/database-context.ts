import { Inject, Injectable } from '@nestjs/common';
import { AsyncLocalStorage } from 'node:async_hooks';
import { TransactionRunner } from '../common/application/transaction-runner';
import { DATABASE, type Database, type Transaction } from './database.types';

/**
 * Conexão corrente: a transação em andamento, se houver, ou o pool.
 *
 * Os repositórios usam sempre `current`, então nenhuma consulta feita dentro de uma transação
 * escapa para outra conexão. Isso evita leituras fora da transação e o esgotamento do pool
 * (requisições presas em transações, cada uma esperando uma segunda conexão).
 */
@Injectable()
export class DatabaseContext extends TransactionRunner {
  private readonly transaction = new AsyncLocalStorage<Transaction>();

  constructor(@Inject(DATABASE) private readonly db: Database) {
    super();
  }

  get current(): Database | Transaction {
    return this.transaction.getStore() ?? this.db;
  }

  run<T>(work: () => Promise<T>): Promise<T> {
    if (this.transaction.getStore()) return work();
    return this.db.transaction((tx) => this.transaction.run(tx, work));
  }
}
