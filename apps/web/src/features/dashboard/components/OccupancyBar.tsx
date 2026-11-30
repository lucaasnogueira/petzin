import type { Occupancy } from '@/api/types';
import { formatDayMonth, formatWeekday } from '@/lib/format';

const HIGH_OCCUPANCY = 0.8;
/** Altura mínima, para que um dia vazio ainda apareça. */
const MIN_HEIGHT_PERCENT = 2;

/** A cor muda conforme a lotação para que dias críticos saltem aos olhos. */
function occupancyLevel(rate: number): 'ok' | 'high' | 'full' {
  if (rate >= 1) return 'full';
  return rate >= HIGH_OCCUPANCY ? 'high' : 'ok';
}

interface OccupancyBarProps {
  day: Occupancy['days'][number];
  totalKennels: number;
}

export function OccupancyBar({ day, totalKennels }: OccupancyBarProps) {
  const dayMonth = formatDayMonth(day.date);
  const label = `${dayMonth}: ${day.occupied} de ${totalKennels} canis ocupados`;
  return (
    <div className="occupancy-chart__column" role="listitem" title={label} aria-label={label}>
      <span className="occupancy-chart__value">{day.occupied}</span>
      <div className="occupancy-chart__track">
        <div
          className={`occupancy-chart__bar occupancy-chart__bar--${occupancyLevel(day.occupancyRate)}`}
          style={{ height: `${Math.max(day.occupancyRate * 100, MIN_HEIGHT_PERCENT)}%` }}
        />
      </div>
      <span className="occupancy-chart__day">
        {formatWeekday(day.date)}
        <br />
        {dayMonth}
      </span>
    </div>
  );
}
