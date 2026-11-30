import type { Occupancy } from '@/api/types';
import { formatDayMonth, formatWeekday } from '@/lib/format';

const HIGH_OCCUPANCY = 0.8;

/** A cor muda conforme a lotação para que dias críticos saltem aos olhos. */
function occupancyLevel(rate: number): 'ok' | 'high' | 'full' {
  if (rate >= 1) return 'full';
  return rate >= HIGH_OCCUPANCY ? 'high' : 'ok';
}

interface OccupancyBarProps {
  day: Occupancy['days'][number];
  totalKennels: number;
  onSelect: () => void;
}

/** Um dia do gráfico: cada célula é um canil. */
export function OccupancyBar({ day, totalKennels, onSelect }: OccupancyBarProps) {
  const dayMonth = formatDayMonth(day.date);
  const [dayNumber, month] = dayMonth.split('/');
  const label = `${dayMonth}: ${day.occupied} de ${totalKennels} canis ocupados`;
  const level = day.occupied === 0 ? 'empty' : occupancyLevel(day.occupancyRate);
  return (
    <div role="listitem">
      <button
        type="button"
        className={`occupancy-chart__column occupancy-chart__column--${level}`}
        title={label}
        aria-label={`${label}. Reservar a partir deste dia`}
        disabled={day.available === 0}
        onClick={onSelect}
      >
        <span className="occupancy-chart__value">{day.occupied}</span>
        <span className="occupancy-chart__track">
          {Array.from({ length: totalKennels }, (_, index) => (
            <span
              key={index}
              className={`occupancy-chart__cell ${index < day.occupied ? 'is-occupied' : ''}`}
            />
          ))}
        </span>
        <span className="occupancy-chart__day">
          {formatWeekday(day.date)}
          <strong>
            {dayNumber}
            <span className="occupancy-chart__month">/{month}</span>
          </strong>
        </span>
      </button>
    </div>
  );
}
