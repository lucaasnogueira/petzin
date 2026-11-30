import { CalendarPlus } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { PageHeader } from '@/components/ui/PageHeader';
import { Pagination } from '@/components/ui/Pagination';
import { QueryState } from '@/components/ui/QueryState';
import { useWorkspace } from '@/features/workspace/workspace-context';
import { usePaginatedFilters } from '@/hooks/use-paginated-filters';
import { ReservationFilters, type ReservationFiltersValue } from './components/ReservationFilters';
import { ReservationsTable } from './components/ReservationsTable';
import { useReservations } from './queries';

const PAGE_SIZE = 20;

export function ReservationsPage() {
  const { open } = useWorkspace();
  const { filters, updateFilters, page, setPage } = usePaginatedFilters<ReservationFiltersValue>({
    phase: '',
    from: '',
    to: '',
  });
  // Agendadas e em andamento: a mais próxima primeiro. Histórico: a mais recente primeiro.
  const isOngoing = filters.phase === 'UPCOMING' || filters.phase === 'IN_PROGRESS';
  const reservations = useReservations({
    phase: filters.phase || undefined,
    from: filters.from || undefined,
    to: filters.to || undefined,
    order: isOngoing ? 'asc' : 'desc',
    page,
    pageSize: PAGE_SIZE,
  });

  return (
    <>
      <PageHeader
        title="Reservas"
        actions={
          <Button
            icon={<CalendarPlus size={16} aria-hidden />}
            onClick={() => open({ type: 'new-reservation' })}
          >
            Nova reserva
          </Button>
        }
      />
      <Card>
        <ReservationFilters value={filters} onChange={updateFilters} />
        <QueryState query={reservations}>
          {(result) => (
            <>
              <ReservationsTable reservations={result.data} />
              <Pagination meta={result.meta} onChange={setPage} />
            </>
          )}
        </QueryState>
      </Card>
    </>
  );
}
