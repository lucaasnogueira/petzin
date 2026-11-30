import { Link } from 'react-router';
import type { Reservation } from '@/api/types';

/** Pets da reserva, com as observações da estadia logo abaixo. */
export function ReservationPets({ reservation: { pets, notes } }: { reservation: Reservation }) {
  return (
    <>
      {pets.map((pet, index) => (
        <span key={pet.id}>
          {index > 0 && ', '}
          <Link to={`/pets/${pet.id}`}>{pet.name}</Link>
        </span>
      ))}
      {notes && <div className="muted small multiline">{notes}</div>}
    </>
  );
}
