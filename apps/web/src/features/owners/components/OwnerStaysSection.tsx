import { useState } from 'react';
import { Pagination } from '@/components/ui/Pagination';
import { QueryState } from '@/components/ui/QueryState';
import { Section } from '@/components/ui/Section';
import { StayList } from '@/features/reservations/components/StayList';
import { useReservations } from '@/features/reservations/queries';

const PAGE_SIZE = 10;

export function OwnerStaysSection({ ownerId }: { ownerId: number }) {
  const [page, setPage] = useState(1);
  const reservations = useReservations({ ownerId, page, pageSize: PAGE_SIZE });

  return (
    <Section title="Hospedagens">
      <QueryState query={reservations}>
        {({ data, meta }) => (
          <>
            <StayList reservations={data} />
            <Pagination meta={meta} onChange={setPage} />
          </>
        )}
      </QueryState>
    </Section>
  );
}
