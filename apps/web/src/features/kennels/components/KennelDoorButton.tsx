import { Plus } from 'lucide-react';
import type { Kennel } from '@/api/types';
import { KennelDoor } from '@/components/domain/KennelDoor';
import { useWorkspace, type Panel } from '@/features/workspace/workspace-context';
import { kennelStatus } from '../kennel-status';
import './KennelDoorButton.css';

const hints = {
  free: 'livre, reservar',
  occupied: 'ocupado, ver hospedagem',
  inactive: 'em manutenção',
};

/** Canil livre abre a reserva já com ele escolhido; ocupado mostra quem está hospedado. */
function panelFor({ id, currentReservationId }: Kennel): Panel {
  return currentReservationId === null
    ? { type: 'new-reservation', kennelId: id }
    : { type: 'reservation', id: currentReservationId };
}

export function KennelDoorButton({ kennel }: { kennel: Kennel }) {
  const { open } = useWorkspace();
  const status = kennelStatus(kennel);
  const label = `Canil ${kennel.number}: ${hints[status]}`;
  return (
    <button
      type="button"
      className="kennel-door-button"
      aria-label={label}
      title={label}
      disabled={status === 'inactive'}
      onClick={() => open(panelFor(kennel))}
    >
      <KennelDoor number={kennel.number} size="lg" status={status} />
      {status === 'free' && (
        <span className="kennel-door-button__plus" aria-hidden>
          <Plus size={14} strokeWidth={3} />
        </span>
      )}
    </button>
  );
}
