import type { ReactNode } from 'react';
import './FilterBar.css';

export function FilterBar({ children }: { children: ReactNode }) {
  return <div className="filters">{children}</div>;
}
