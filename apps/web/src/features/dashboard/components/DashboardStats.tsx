import { BedDouble, LogIn, LogOut, Warehouse } from 'lucide-react';
import type { Occupancy } from '@/api/types';
import type { TodayStays } from '../today-stays';
import { StatCard } from './StatCard';

interface DashboardStatsProps {
  occupancy?: Occupancy;
  stays?: TodayStays;
}

export function DashboardStats({ occupancy, stays }: DashboardStatsProps) {
  const freeKennels = occupancy && `${occupancy.days[0].available}/${occupancy.totalKennels}`;
  return (
    <div className="stats">
      <StatCard icon={Warehouse} label="Canis livres hoje" value={freeKennels} />
      <StatCard icon={BedDouble} label="Pets hospedados" value={stays?.hostedPets} />
      <StatCard icon={LogIn} label="Entradas hoje" value={stays?.checkIns.length} />
      <StatCard icon={LogOut} label="Saídas hoje" value={stays?.checkOuts.length} />
    </div>
  );
}
