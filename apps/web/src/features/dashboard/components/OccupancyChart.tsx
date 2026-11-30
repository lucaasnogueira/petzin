import type { Occupancy } from '@/api/types';
import { OccupancyBar } from './OccupancyBar';
import './OccupancyChart.css';

/** Barras de ocupação por dia, em CSS puro. */
export function OccupancyChart({ occupancy: { days, totalKennels } }: { occupancy: Occupancy }) {
  return (
    <figure className="occupancy-chart">
      <div className="occupancy-chart__bars" role="list">
        {days.map((day) => (
          <OccupancyBar key={day.date} day={day} totalKennels={totalKennels} />
        ))}
      </div>
      <figcaption className="muted small">
        Canis ocupados por dia (de {totalKennels}). Laranja: 80% ou mais. Vermelho: lotado.
      </figcaption>
    </figure>
  );
}
