import type { Reservation } from '@/api/types';
import { EmptyState } from '@/components/ui/EmptyState';
import { joinNames, pluralize } from '@/lib/format';
import './MovementList.css';

interface MovementListProps {
  reservations: Reservation[];
  emptyTitle: string;
}

export function MovementList({ reservations, emptyTitle }: MovementListProps) {
  if (reservations.length === 0) return <EmptyState title={emptyTitle} />;
  return (
    <ul className="movement-list">
      {reservations.map(({ id, kennel, pets, owner, nights }) => (
        <li key={id}>
          <span className="movement-list__kennel">Canil {kennel.number}</span>
          <span>
            {joinNames(pets)}
            <span className="muted"> · {owner.name}</span>
          </span>
          <span className="muted small">{pluralize(nights, 'diária', 'diárias')}</span>
        </li>
      ))}
    </ul>
  );
}
