import { Moon } from 'lucide-react';
import type { Reservation } from '@/api/types';
import { formatDayShortMonth, formatWeekday, pluralize } from '@/lib/format';
import './StayDates.css';

type StayDatesProps = Pick<Reservation, 'checkIn' | 'checkOut' | 'nights'>;

export function StayDates({ checkIn, checkOut, nights }: StayDatesProps) {
  return (
    <div className="stay-dates">
      <div>
        <span className="muted">Entra {formatWeekday(checkIn)}</span>
        <strong>{formatDayShortMonth(checkIn)}</strong>
        <span className="muted small">{checkIn.slice(0, 4)}</span>
      </div>
      <div className="stay-dates__path">
        <span className="with-icon">
          <Moon size={15} aria-hidden /> {pluralize(nights, 'noite', 'noites')}
        </span>
      </div>
      <div>
        <span className="muted">Sai {formatWeekday(checkOut)}</span>
        <strong>{formatDayShortMonth(checkOut)}</strong>
        <span className="muted small">{checkOut.slice(0, 4)}</span>
      </div>
    </div>
  );
}
