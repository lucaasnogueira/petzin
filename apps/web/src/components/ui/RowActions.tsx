import type { ReactNode } from 'react';
import './RowActions.css';

/** Ações rápidas de uma linha de tabela. */
export function RowActions({ children }: { children: ReactNode }) {
  return <div className="row-actions">{children}</div>;
}
