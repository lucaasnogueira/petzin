import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { IconButton } from '@/components/ui/IconButton';
import { addDays, addMonths, monthStart } from '@/lib/dates';
import { useOccupancy } from '../queries';
import './StayCalendar.css';
import { StayDay, type StayRange } from './StayDay';
import { StayMonth } from './StayMonth';

const ARROWS: Record<string, number | undefined> = {
  ArrowLeft: -1,
  ArrowRight: 1,
  ArrowUp: -7,
  ArrowDown: 7,
};

interface StayCalendarProps {
  today: string;
  checkIn: string;
  checkOut: string;
  onChange: (checkIn: string, checkOut: string) => void;
}

/** Dois cliques: entrada e saída. Cada dia mostra quanto do hotel já está ocupado. */
export function StayCalendar({ today, checkIn, checkOut, onChange }: StayCalendarProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [month, setMonth] = useState(monthStart(checkIn || today));
  const [isPickingEnd, setIsPickingEnd] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);
  const [focused, setFocused] = useState<string | null>(null);

  const nextMonth = addMonths(month, 1);
  const occupancy = useOccupancy(month, addMonths(month, 2));
  const days = new Map(occupancy.data?.days.map((day) => [day.date, day]));

  const isPreviewing = isPickingEnd && hovered !== null && hovered > checkIn;
  const range: StayRange = { start: checkIn, end: isPreviewing ? hovered : checkOut };

  // Datas digitadas nos campos também aparecem no calendário.
  useEffect(() => {
    if (!checkIn) return;
    const target = monthStart(checkIn);
    setMonth((current) =>
      target === current || target === addMonths(current, 1) ? current : target,
    );
  }, [checkIn]);

  useEffect(() => {
    if (!focused) return;
    const day = rootRef.current?.querySelector<HTMLElement>(`[data-date="${focused}"]`);
    // Fora dos meses à vista: mostra o mês do dia.
    if (!day) setMonth(monthStart(focused));
    day?.focus();
  }, [focused, month]);

  const select = (date: string) => {
    if (isPickingEnd && date > checkIn) {
      onChange(checkIn, date);
      setIsPickingEnd(false);
    } else {
      onChange(date, addDays(date, 1));
      setIsPickingEnd(true);
    }
    setHovered(null);
  };

  const handleArrows = (event: KeyboardEvent) => {
    const step = ARROWS[event.key];
    const current = (event.target as HTMLElement).dataset.date;
    if (!step || !current) return;
    event.preventDefault();
    const target = addDays(current, step);
    if (target >= today) setFocused(target);
  };

  const renderDay = (date: string) => (
    <StayDay
      key={date}
      date={date}
      today={today}
      range={range}
      occupancy={days.get(date)}
      isPickingEnd={isPickingEnd}
      isFocusable={date === checkIn}
      onSelect={() => select(date)}
      onHover={() => setHovered(date)}
    />
  );

  return (
    <div ref={rootRef} className="stay-calendar" onKeyDown={handleArrows}>
      <div className="stay-calendar__months" onMouseLeave={() => setHovered(null)}>
        <div className="stay-calendar__nav">
          <IconButton
            label="Mês anterior"
            disabled={month <= monthStart(today)}
            onClick={() => setMonth(addMonths(month, -1))}
          >
            <ChevronLeft size={20} />
          </IconButton>
          <IconButton label="Próximo mês" onClick={() => setMonth(nextMonth)}>
            <ChevronRight size={20} />
          </IconButton>
        </div>
        <StayMonth month={month} today={today} renderDay={renderDay} />
        <StayMonth month={nextMonth} today={today} renderDay={renderDay} />
      </div>
      <div className="stay-calendar__legend small muted">
        <span className={isPickingEnd ? 'stay-calendar__hint' : undefined} aria-live="polite">
          {isPickingEnd ? 'Agora escolha o dia da saída' : 'Escolha a entrada e depois a saída'}
        </span>
        <span className="stay-calendar__keys" aria-hidden>
          <span>
            <span className="stay-day__meter">
              <i style={{ width: '40%' }} />
            </span>
            Ocupação
          </span>
          <span>
            <span className="stay-day__meter stay-day__meter--full">
              <i style={{ width: '100%' }} />
            </span>
            Lotado
          </span>
        </span>
      </div>
    </div>
  );
}
