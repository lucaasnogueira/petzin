import { CalendarDays, LayoutDashboard, PawPrint, Users, Warehouse } from 'lucide-react';
import type { ReactNode } from 'react';
import { NavLink } from 'react-router';
import './Sidebar.css';

const navigation = [
  { to: '/', label: 'Painel', icon: LayoutDashboard, end: true },
  { to: '/reservations', label: 'Reservas', icon: CalendarDays },
  { to: '/owners', label: 'Tutores', icon: Users },
  { to: '/pets', label: 'Pets', icon: PawPrint },
  { to: '/kennels', label: 'Canis e preços', icon: Warehouse },
];

export function Sidebar({ action }: { action: ReactNode }) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <span className="brand__logo" aria-hidden>
          <PawPrint size={22} />
        </span>
        <span>
          PetzIn
          <small>Hotel & creche</small>
        </span>
      </div>
      {action}
      <nav aria-label="Principal">
        {navigation.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) => `nav-link ${isActive ? 'is-active' : ''}`}
          >
            <Icon size={18} aria-hidden />
            {label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
