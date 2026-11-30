import { existsSync } from 'node:fs';

/**
 * Carrega apps/api/.env para os scripts de linha de comando (migrate/seed), como o Nest já faz
 * na aplicação. Variáveis já definidas no ambiente (ex.: no Docker) têm prioridade.
 */
export function loadLocalEnv(): void {
  if (existsSync('.env')) process.loadEnvFile('.env');
}
