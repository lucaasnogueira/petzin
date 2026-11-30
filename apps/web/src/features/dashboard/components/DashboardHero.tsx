import { CalendarPlus, PawPrint } from 'lucide-react';
import type { Occupancy } from '@/api/types';
import { Button } from '@/components/ui/Button';
import { useWorkspace } from '@/features/workspace/workspace-context';
import { formatLongDate } from '@/lib/format';
import type { TodayStays } from '../today-stays';
import './DashboardHero.css';
import { HeroStat } from './HeroStat';

interface DashboardHeroProps {
  today: string;
  occupancy?: Occupancy;
  stays?: TodayStays;
}

/** Abertura do painel: o dia, os números da operação e a ação principal. */
export function DashboardHero({ today, occupancy, stays }: DashboardHeroProps) {
  const { open } = useWorkspace();
  const total = occupancy && `de ${occupancy.totalKennels}`;
  return (
    <header className="hero">
      <PawPrint className="hero__paw" aria-hidden />
      <div className="hero__top">
        <div>
          <p className="hero__greeting">Hoje no hotel</p>
          <h1>{formatLongDate(today)}</h1>
        </div>
        <Button
          variant="accent"
          icon={<CalendarPlus size={18} aria-hidden />}
          onClick={() => open({ type: 'new-reservation' })}
        >
          Nova reserva
        </Button>
      </div>
      <dl className="hero__stats">
        <HeroStat label="Canis livres" value={occupancy?.days[0].available} detail={total} />
        <HeroStat label="Pets hospedados" value={stays?.hostedPets} />
        <HeroStat label="Entradas" value={stays?.checkIns.length} />
        <HeroStat label="Saídas" value={stays?.checkOuts.length} />
      </dl>
    </header>
  );
}
