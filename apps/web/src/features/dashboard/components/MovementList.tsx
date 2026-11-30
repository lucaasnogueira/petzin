import type { Reservation } from '@/api/types';
import { KennelDoor } from '@/components/domain/KennelDoor';
import { EmptyState } from '@/components/ui/EmptyState';
import { useWorkspace } from '@/features/workspace/workspace-context';
import { joinNames, pluralize } from '@/lib/format';
import './MovementList.css';

interface MovementListProps {
  reservations: Reservation[];
  emptyTitle: string;
}

export function MovementList({ reservations, emptyTitle }: MovementListProps) {
  const { open } = useWorkspace();
  if (reservations.length === 0) return <EmptyState title={emptyTitle} />;
  return (
    <ul className="movement-list">
      {reservations.map(({ id, kennel, pets, owner, nights }) => (
        <li key={id}>
          <button type="button" onClick={() => open({ type: 'reservation', id })}>
            <KennelDoor number={kennel.number} />
            <span className="movement-list__guest">
              <strong>{joinNames(pets)}</strong>
              <span className="muted small">
                {owner.name}, canil {kennel.number}
              </span>
            </span>
            <span className="muted small">{pluralize(nights, 'diária', 'diárias')}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}
