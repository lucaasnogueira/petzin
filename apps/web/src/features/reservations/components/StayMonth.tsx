import type { ReactNode } from 'react';
import { monthWeeks } from '@/lib/dates';
import { formatMonth } from '@/lib/format';

const WEEKDAYS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];

interface StayMonthProps {
  month: string;
  today: string;
  renderDay: (date: string) => ReactNode;
}

export function StayMonth({ month, today, renderDay }: StayMonthProps) {
  return (
    <div className="stay-month">
      <h3>{formatMonth(month)}</h3>
      <div className="stay-month__grid" role="group" aria-label={formatMonth(month)}>
        <div className="stay-month__week" aria-hidden>
          {WEEKDAYS.map((weekday) => (
            <span key={weekday} className="stay-month__weekday">
              {weekday}
            </span>
          ))}
        </div>
        {monthWeeks(month).map((week, index) => {
          const isPast = week.every((date) => date === null || date < today);
          return (
            <div key={index} className={`stay-month__week ${isPast ? 'is-past' : ''}`}>
              {week.map((date, day) => (date ? renderDay(date) : <span key={`blank-${day}`} />))}
            </div>
          );
        })}
      </div>
    </div>
  );
}
