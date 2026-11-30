import type { Reservation } from '@/api/types';
import { PanelLink } from '@/features/workspace/PanelLink';

/** Pets da reserva, com as observações da estadia logo abaixo. */
export function ReservationPets({ reservation: { pets, notes } }: { reservation: Reservation }) {
  return (
    <>
      {pets.map((pet, index) => (
        <span key={pet.id}>
          {index > 0 && ', '}
          <PanelLink type="pet" id={pet.id}>
            {pet.name}
          </PanelLink>
        </span>
      ))}
      {notes && <div className="muted small multiline">{notes}</div>}
    </>
  );
}
