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

export function DataTable<T extends { id: number }>({ columns, rows, isMuted }: DataTableProps<T>) {
  return (
    <div className="table-wrapper">
      <table className="table">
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
            <tr key={row.id} className={isMuted?.(row) ? 'row--muted' : undefined}>
              {columns.map(({ key, align, render }) => (
                <td key={key} className={align}>
                  {render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
