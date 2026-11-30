import type { Occupancy } from '@/api/types';
import { addDays, monthStart } from '@/lib/dates';
import { formatDayShortMonth, formatWeekday, pluralize } from '@/lib/format';

const HIGH_OCCUPANCY = 0.8;

function meterLevel(rate: number): 'ok' | 'high' | 'full' {
  if (rate >= 1) return 'full';
  return rate >= HIGH_OCCUPANCY ? 'high' : 'ok';
}

export interface StayRange {
  start: string;
  end: string;
}

interface StayDayProps {
  date: string;
  today: string;
  range: StayRange;
  /** Ausente enquanto a ocupação não chega. */
  occupancy?: Occupancy['days'][number];
  /** Escolhendo a saída: um dia lotado ainda serve, porque ninguém dorme nele. */
  isPickingEnd: boolean;
  isFocusable: boolean;
  onSelect: () => void;
  onHover: () => void;
}

export function StayDay({
  date,
  today,
  range,
  occupancy,
  isPickingEnd,
  isFocusable,
  onSelect,
  onHover,
}: StayDayProps) {
  const isPast = date < today;
  const isFull = occupancy?.available === 0;
  const weekday = new Date(`${date}T00:00:00Z`).getUTCDay();
  const nextDay = addDays(date, 1);
  const isLastOfMonth = nextDay === monthStart(nextDay);
  const classes = [
    'stay-day',
    date === range.start && 'is-start',
    date === range.end && 'is-end',
    date > range.start && date < range.end && 'is-between',
    date === today && 'is-today',
    isFull && !isPast && 'is-full',
    // A faixa arredonda onde a linha quebra: fim de semana ou virada de mês.
    (weekday === 0 || date === monthStart(date)) && 'is-week-start',
    (weekday === 6 || isLastOfMonth) && 'is-week-end',
  ];
  const free = occupancy && pluralize(occupancy.available, 'canil livre', 'canis livres');

  return (
    <button
      type="button"
      className={classes.filter(Boolean).join(' ')}
      data-date={date}
      aria-label={[`${formatWeekday(date)}, ${formatDayShortMonth(date)}`, !isPast && free]
        .filter(Boolean)
        .join(', ')}
      aria-pressed={date === range.start || date === range.end}
      title={isPast ? undefined : free}
      disabled={isPast || (isFull && !(isPickingEnd && date > range.start))}
      tabIndex={isFocusable ? 0 : -1}
      onClick={onSelect}
      onMouseEnter={onHover}
    >
      <span className="stay-day__number">{Number(date.slice(8))}</span>
      {!isPast && (
        <span
          className={`stay-day__meter stay-day__meter--${meterLevel(occupancy?.occupancyRate ?? 0)}`}
        >
          <i style={{ width: `${(occupancy?.occupancyRate ?? 0) * 100}%` }} />
        </span>
      )}
    </button>
  );
}
