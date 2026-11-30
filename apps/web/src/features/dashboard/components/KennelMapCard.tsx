import type { Reservation } from '@/api/types';
import { Card } from '@/components/ui/Card';
import { QueryState } from '@/components/ui/QueryState';
import { KennelDoorButton } from '@/features/kennels/components/KennelDoorButton';
import { useKennels } from '@/features/kennels/queries';
import { joinNames } from '@/lib/format';
import './KennelMapCard.css';

interface KennelMapCardProps {
  /** Quem dorme no hotel hoje, para dar nome aos canis ocupados. */
  hosted: Reservation[];
}

/** O hotel hoje: um toque reserva o canil livre ou abre a hospedagem. */
export function KennelMapCard({ hosted }: KennelMapCardProps) {
  const kennels = useKennels();
  return (
    <Card title="Canis agora">
      <QueryState query={kennels}>
        {(items) => (
          <ul className="kennel-map">
            {items.map((kennel) => {
              const stay = hosted.find(({ id }) => id === kennel.currentReservationId);
              return (
                <li key={kennel.id}>
                  <KennelDoorButton kennel={kennel} />
                  {stay && <strong>{joinNames(stay.pets)}</strong>}
                </li>
              );
            })}
          </ul>
        )}
      </QueryState>
    </Card>
  );
}
