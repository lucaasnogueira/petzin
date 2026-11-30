import type { ReactNode } from 'react';
import './Badge.css';

interface BadgeProps {
  tone?: 'neutral' | 'success' | 'info' | 'warning' | 'danger';
  children: ReactNode;
}

export function Badge({ tone = 'neutral', children }: BadgeProps) {
  return <span className={`badge badge--${tone}`}>{children}</span>;
}
