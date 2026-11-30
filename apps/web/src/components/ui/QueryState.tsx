import type { ReactNode } from 'react';
import { ErrorAlert } from './ErrorAlert';
import { Spinner } from './Spinner';

interface QueryStateProps<T> {
  query: { error: unknown; data: T | undefined };
  children: (data: T) => ReactNode;
}

/** Padroniza os três estados de uma consulta: carregando, erro e conteúdo. */
export function QueryState<T>({ query, children }: QueryStateProps<T>) {
  if (query.error) return <ErrorAlert error={query.error} title="Erro ao carregar" />;
  if (query.data === undefined) return <Spinner />;
  return children(query.data);
}
