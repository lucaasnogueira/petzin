/**
 * Porta de transação. Tudo que os repositórios fizerem dentro de `work` participa da mesma
 * transação, sem que o caso de uso precise conhecer ou repassar a conexão.
 */
export abstract class TransactionRunner {
  abstract run<T>(work: () => Promise<T>): Promise<T>;
}
