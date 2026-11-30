import { PawPrint } from 'lucide-react';
import type { ReactNode } from 'react';
import './EmptyState.css';

interface EmptyStateProps {
  title: string;
  description?: string;
  action?: ReactNode;
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="empty-state">
      <PawPrint className="empty-state__icon" size={28} aria-hidden />
      <p className="empty-state__title">{title}</p>
      {description && <p className="muted">{description}</p>}
      {action}
    </div>
  );
}
