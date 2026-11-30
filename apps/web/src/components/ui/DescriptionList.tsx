import type { ReactNode } from 'react';
import './DescriptionList.css';

export function DescriptionList({ items }: { items: Array<[term: string, value: ReactNode]> }) {
  return (
    <dl className="description-list">
      {items.map(([term, value]) => (
        <div key={term}>
          <dt>{term}</dt>
          <dd className="multiline">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
