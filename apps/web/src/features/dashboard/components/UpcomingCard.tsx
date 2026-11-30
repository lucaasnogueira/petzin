import { Plus } from 'lucide-react';
import { Link } from 'react-router';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { QueryState } from '@/components/ui/QueryState';
import { ReservationsTable } from '@/features/reservations/components/ReservationsTable';
import { useReservations } from '@/features/reservations/queries';
import { useWorkspace } from '@/features/workspace/workspace-context';

const PAGE_SIZE = 5;

export function UpcomingCard() {
  const { open } = useWorkspace();
  const reservations = useReservations({ phase: 'UPCOMING', order: 'asc', pageSize: PAGE_SIZE });
  return (
    <Card
      title="Próximas reservas"
      actions={
        <Button
          size="sm"
          variant="secondary"
          icon={<Plus size={14} aria-hidden />}
          onClick={() => open({ type: 'new-reservation' })}
        >
          Reservar
        </Button>
      }
    >
      <QueryState query={reservations}>
        {({ data, meta }) => (
          <>
            <ReservationsTable reservations={data} />
            {meta.total > data.length && (
              <Link to="/reservations">Ver todas as {meta.total} agendadas</Link>
            )}
          </>
        )}
      </QueryState>
    </Card>
  );
}
