import { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Pagination } from '@/components/ui/Pagination';
import { QueryState } from '@/components/ui/QueryState';
import { ReservationsTable } from '@/features/reservations/components/ReservationsTable';
import { useReservations } from '@/features/reservations/queries';

const PAGE_SIZE = 10;

export function OwnerReservationsCard({ ownerId }: { ownerId: number }) {
  const [page, setPage] = useState(1);
  const reservations = useReservations({ ownerId, page, pageSize: PAGE_SIZE });

  return (
    <Card title="Reservas">
      <QueryState query={reservations}>
        {(result) => (
          <>
            <ReservationsTable reservations={result.data} hideOwner />
            <Pagination meta={result.meta} onChange={setPage} />
          </>
        )}
      </QueryState>
    </Card>
  );
}
