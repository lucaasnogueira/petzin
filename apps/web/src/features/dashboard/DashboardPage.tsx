import { Card } from '@/components/ui/Card';
import { QueryState } from '@/components/ui/QueryState';
import { hotelToday } from '@/lib/dates';
import { DashboardHero } from './components/DashboardHero';
import { KennelMapCard } from './components/KennelMapCard';
import { MovementList } from './components/MovementList';
import { OccupancyChart } from './components/OccupancyChart';
import { UpcomingCard } from './components/UpcomingCard';
import { OCCUPANCY_DAYS, useTodayStays, useUpcomingOccupancy } from './queries';

export function DashboardPage() {
  const today = hotelToday();
  const occupancy = useUpcomingOccupancy(today);
  const stays = useTodayStays(today);

  return (
    <>
      <DashboardHero today={today} occupancy={occupancy.data} stays={stays.data} />

      <KennelMapCard hosted={stays.data?.hosted ?? []} />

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

      <UpcomingCard />

      <Card title={`Ocupação nos próximos ${OCCUPANCY_DAYS} dias`}>
        <QueryState query={occupancy}>{(data) => <OccupancyChart occupancy={data} />}</QueryState>
      </Card>
    </>
  );
}
