import type { Reservation } from '@/api/types';
import { KennelDoor } from '@/components/domain/KennelDoor';
import { PhaseBadge } from '@/components/domain/PhaseBadge';
import { EmptyState } from '@/components/ui/EmptyState';
import { formatDate, formatMoney, joinNames, pluralize } from '@/lib/format';
import { ReservationRowActions } from './ReservationRowActions';
import './StayList.css';

interface StayListProps {
  reservations: Reservation[];
  /** No perfil de um pet, basta dizer com quem ele divide o canil. */
  petId?: number;
}

function guests({ pets }: Reservation, petId?: number): string {
  if (petId === undefined) return joinNames(pets);
  const others = pets.filter(({ id }) => id !== petId);
  return others.length > 0 ? `com ${joinNames(others)}` : 'sozinho no canil';
}

export function StayList({ reservations, petId }: StayListProps) {
  if (reservations.length === 0) {
    return (
      <EmptyState title="Nenhuma hospedagem" description="As reservas feitas aparecem aqui." />
    );
  }
  return (
    <ul className="stay-list">
      {reservations.map((reservation) => {
        const { id, kennel, checkIn, checkOut, nights, notes, totalAmount, phase } = reservation;
        return (
          <li key={id} className={phase === 'CANCELLED' ? 'is-muted' : undefined}>
            <KennelDoor number={kennel.number} />
            <div className="stay-list__main">
              <span>
                <strong>
                  {formatDate(checkIn)} → {formatDate(checkOut)}
                </strong>
                <PhaseBadge phase={phase} />
              </span>
              <span className="muted small">
                {pluralize(nights, 'diária', 'diárias')}, {guests(reservation, petId)}
              </span>
              {notes && <span className="muted small multiline">{notes}</span>}
            </div>
            <span className="stay-list__price">{formatMoney(totalAmount)}</span>
            <ReservationRowActions reservation={reservation} />
          </li>
        );
      })}
    </ul>
  );
}
