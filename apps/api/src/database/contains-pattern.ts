import { sql, type SQL } from 'drizzle-orm';
import type { PgColumn } from 'drizzle-orm/pg-core';

/** Monta o padrão de busca "contém" para ILIKE, escapando os curingas digitados pelo usuário. */
export function containsPattern(term: string): string {
  return `%${term.replace(/[\\%_]/g, (char) => `\\${char}`)}%`;
}

/** A coluna contém o termo, sem diferenciar acentos nem maiúsculas. */
export function containsText(column: PgColumn, term: string): SQL {
  return sql`unaccent(${column}) ilike unaccent(${containsPattern(term)})`;
}
