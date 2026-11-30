import type { Occupancy } from '@/api/types';
import { useWorkspace } from '@/features/workspace/workspace-context';
import { OccupancyBar } from './OccupancyBar';
import './OccupancyChart.css';

/** Ocupação por dia, uma célula por canil, em CSS puro. */
export function OccupancyChart({ occupancy: { days, totalKennels } }: { occupancy: Occupancy }) {
  const { open } = useWorkspace();
  return (
    <figure className="occupancy-chart">
      <div className="occupancy-chart__bars" role="list">
        {days.map((day) => (
          <OccupancyBar
            key={day.date}
            day={day}
            totalKennels={totalKennels}
            onSelect={() => open({ type: 'new-reservation', checkIn: day.date })}
          />
        ))}
      </div>
      <figcaption className="occupancy-chart__legend muted small">
        <span>Cada célula é um dos {totalKennels} canis. Escolha um dia para reservar.</span>
        <span className="occupancy-chart__key occupancy-chart__key--ok">Ocupado</span>
        <span className="occupancy-chart__key occupancy-chart__key--high">80% ou mais</span>
        <span className="occupancy-chart__key occupancy-chart__key--full">Lotado</span>
      </figcaption>
    </figure>
  );
}
