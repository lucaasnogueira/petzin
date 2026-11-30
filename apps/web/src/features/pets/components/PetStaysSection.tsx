import { Plus } from 'lucide-react';
import { useState } from 'react';
import type { Pet } from '@/api/types';
import { Button } from '@/components/ui/Button';
import { Pagination } from '@/components/ui/Pagination';
import { QueryState } from '@/components/ui/QueryState';
import { Section } from '@/components/ui/Section';
import { StayList } from '@/features/reservations/components/StayList';
import { useWorkspace } from '@/features/workspace/workspace-context';
import { usePetReservations } from '../queries';

export function PetStaysSection({ pet }: { pet: Pet }) {
  const { open } = useWorkspace();
  const [page, setPage] = useState(1);
  const reservations = usePetReservations(pet.id, page);

  return (
    <Section
      title="Hospedagens"
      actions={
        <Button
          size="sm"
          variant="secondary"
          icon={<Plus size={14} aria-hidden />}
          onClick={() => open({ type: 'new-reservation', ownerId: pet.owner.id, petIds: [pet.id] })}
        >
          Nova hospedagem
        </Button>
      }
    >
      <QueryState query={reservations}>
        {({ data, meta }) => (
          <>
            <StayList reservations={data} petId={pet.id} />
            <Pagination meta={meta} onChange={setPage} />
          </>
        )}
      </QueryState>
    </Section>
  );
}
