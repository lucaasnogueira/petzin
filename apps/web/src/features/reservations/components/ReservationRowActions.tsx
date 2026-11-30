import { CalendarPlus, Eye } from 'lucide-react';
import type { Reservation } from '@/api/types';
import { IconButton } from '@/components/ui/IconButton';
import { RowActions } from '@/components/ui/RowActions';
import { useWorkspace } from '@/features/workspace/workspace-context';
import { joinNames } from '@/lib/format';
import { CancelReservationButton } from './CancelReservationButton';

export function ReservationRowActions({ reservation }: { reservation: Reservation }) {
  const { open } = useWorkspace();
  const { id, owner, pets, phase } = reservation;
  return (
    <RowActions>
      {phase === 'UPCOMING' && <CancelReservationButton reservation={reservation} />}
      <IconButton
        label={`Reservar de novo para ${joinNames(pets)}`}
        onClick={() =>
          open({
            type: 'new-reservation',
            ownerId: owner.id,
            petIds: pets.map((pet) => pet.id),
          })
        }
      >
        <CalendarPlus size={17} />
      </IconButton>
      <IconButton label={`Ver reserva ${id}`} onClick={() => open({ type: 'reservation', id })}>
        <Eye size={17} />
      </IconButton>
    </RowActions>
  );
}
