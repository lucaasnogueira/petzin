import { CalendarPlus } from 'lucide-react';
import type { Reservation } from '@/api/types';
import { IdentityCard } from '@/components/domain/IdentityCard';
import { PhaseBadge } from '@/components/domain/PhaseBadge';
import { SpeciesIcon } from '@/components/domain/SpeciesIcon';
import { Button } from '@/components/ui/Button';
import { useWorkspace } from '@/features/workspace/workspace-context';
import { formatMoney, joinNames, pluralize } from '@/lib/format';
import { CancelReservationButton } from './CancelReservationButton';

export function ReservationCard({ reservation }: { reservation: Reservation }) {
  const { open } = useWorkspace();
  const { id, pets, owner, kennel, nights, dailyRate, totalAmount, phase } = reservation;

  return (
    <IdentityCard
      media={pets.map((pet) => (
        <SpeciesIcon key={pet.id} species={pet.species} size="lg" />
      ))}
      title={joinNames(pets)}
      subtitle={`Reserva #${id}, canil ${kennel.number}`}
      facts={[
        ['Situação', <PhaseBadge phase={phase} />],
        [
          'Valor',
          `${formatMoney(totalAmount)} (${pluralize(nights, 'diária', 'diárias')} de ${formatMoney(dailyRate)})`,
        ],
      ]}
      actions={
        <>
          <Button
            variant="accent"
            icon={<CalendarPlus size={18} aria-hidden />}
            onClick={() =>
              open({
                type: 'new-reservation',
                ownerId: owner.id,
                petIds: pets.map((pet) => pet.id),
              })
            }
          >
            Reservar de novo
          </Button>
          {phase === 'UPCOMING' && <CancelReservationButton reservation={reservation} />}
        </>
      }
    />
  );
}
