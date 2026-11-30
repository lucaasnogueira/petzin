import type { LucideIcon } from 'lucide-react';
import './StatCard.css';

interface StatCardProps {
  icon: LucideIcon;
  label: string;
  /** Ausente enquanto carrega. */
  value?: string | number;
}

export function StatCard({ icon: Icon, label, value = '—' }: StatCardProps) {
  return (
    <div className="stat">
      <span className="stat__icon">
        <Icon size={20} aria-hidden />
      </span>
      <div>
        <span className="stat__value">{value}</span>
        <span className="stat__label">{label}</span>
      </div>
    </div>
  );
}
