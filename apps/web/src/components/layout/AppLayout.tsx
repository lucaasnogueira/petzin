import { Outlet } from 'react-router';
import './AppLayout.css';
import { Sidebar } from './Sidebar';

export function AppLayout() {
  return (
    <div className="app">
      <Sidebar />
      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}
