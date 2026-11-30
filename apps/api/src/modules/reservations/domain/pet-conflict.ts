import { ConflictError } from '../../../common/domain/domain.errors';
import { joinNames } from '../../../common/domain/join-names';
import type { StayPeriod } from '../../../common/domain/stay-period';

/** Reserva confirmada que já ocupa um dos pets no período pedido. */
export interface PetConflict extends StayPeriod {
  petId: number;
  petName: string;
  reservationId: number;
}

export function petAlreadyBooked(conflicts: PetConflict[]): ConflictError {
  const names = joinNames(conflicts.map(({ petName }) => ({ name: petName })));
  const verb = new Set(conflicts.map(({ petId }) => petId)).size > 1 ? 'têm' : 'tem';
  return new ConflictError(
    'PET_ALREADY_BOOKED',
    `${names} já ${verb} reserva confirmada que cruza o período solicitado.`,
    { conflicts },
  );
}
