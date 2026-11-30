import { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Pagination } from '@/components/ui/Pagination';
import { QueryState } from '@/components/ui/QueryState';
import { ReservationsTable } from '@/features/reservations/components/ReservationsTable';
import { usePetReservations } from '../queries';

export function PetReservationsCard({ petId }: { petId: number }) {
  const [page, setPage] = useState(1);
  const reservations = usePetReservations(petId, page);

  return (
    <Card title="Histórico de hospedagens">
      <QueryState query={reservations}>
        {(result) => (
          <>
            <ReservationsTable reservations={result.data} />
            <Pagination meta={result.meta} onChange={setPage} />
          </>
        )}
      </QueryState>
    </Card>
  );
}
