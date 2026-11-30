import { CalendarPlus } from 'lucide-react';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { Card } from '@/components/ui/Card';
import { PageHeader } from '@/components/ui/PageHeader';
import { QueryState } from '@/components/ui/QueryState';
import { hotelToday } from '@/lib/dates';
import { formatDate } from '@/lib/format';
import { DashboardStats } from './components/DashboardStats';
import { MovementList } from './components/MovementList';
import { OccupancyChart } from './components/OccupancyChart';
import { OCCUPANCY_DAYS, useTodayStays, useUpcomingOccupancy } from './queries';

export function DashboardPage() {
  const today = hotelToday();
  const occupancy = useUpcomingOccupancy(today);
  const stays = useTodayStays(today);

  return (
    <>
      <PageHeader
        title="Painel"
        subtitle={`Hoje, ${formatDate(today)}`}
        actions={
          <ButtonLink to="/reservations/new" icon={<CalendarPlus size={16} aria-hidden />}>
            Nova reserva
          </ButtonLink>
        }
      />

      <DashboardStats occupancy={occupancy.data} stays={stays.data} />

      <Card title={`Ocupação nos próximos ${OCCUPANCY_DAYS} dias`}>
        <QueryState query={occupancy}>{(data) => <OccupancyChart occupancy={data} />}</QueryState>
      </Card>

      <div className="grid grid--2">
        <Card title="Entradas de hoje">
          <QueryState query={stays}>
            {({ checkIns }) => (
              <MovementList reservations={checkIns} emptyTitle="Nenhuma entrada prevista." />
            )}
          </QueryState>
        </Card>
        <Card title="Saídas de hoje">
          <QueryState query={stays}>
            {({ checkOuts }) => (
              <MovementList reservations={checkOuts} emptyTitle="Nenhuma saída prevista." />
            )}
          </QueryState>
        </Card>
      </div>
    </>
  );
}
