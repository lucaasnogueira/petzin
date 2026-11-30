import type { ReactNode } from 'react';
import './DataTable.css';

export interface Column<T> {
  key: string;
  header: string;
  /** Mantém o cabeçalho só para leitores de tela (ex.: coluna de ações). */
  hideHeader?: boolean;
  align?: 'numeric';
  render: (row: T) => ReactNode;
}

interface DataTableProps<T> {
  columns: Array<Column<T>>;
  rows: T[];
  isMuted?: (row: T) => boolean;
}

/** Os `role`s explícitos preservam a tabela para leitores de tela no layout em blocos do celular. */
export function DataTable<T extends { id: number }>({ columns, rows, isMuted }: DataTableProps<T>) {
  return (
    <div className="table-wrapper">
      <table className="table" role="table">
        <thead>
          <tr>
            {columns.map(({ key, header, hideHeader, align }) => (
              <th key={key} className={align} aria-label={hideHeader ? header : undefined}>
                {!hideHeader && header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} role="row" className={isMuted?.(row) ? 'row--muted' : undefined}>
              {columns.map(({ key, header, hideHeader, align, render }) => (
                <td key={key} role="cell" className={align} data-label={hideHeader ? '' : header}>
                  <div>{render(row)}</div>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
