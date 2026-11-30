import type { ReactNode } from 'react';
import { Outlet } from 'react-router';
import './AppLayout.css';
import { Sidebar } from './Sidebar';

interface AppLayoutProps {
  /** Ação global, sempre visível. */
  action: ReactNode;
}

export function AppLayout({ action }: AppLayoutProps) {
  return (
    <div className="app">
      <Sidebar action={action} />
      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}
