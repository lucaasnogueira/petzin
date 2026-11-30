import { TriangleAlert } from 'lucide-react';
import type { ReactNode } from 'react';
import './Alert.css';

interface AlertProps {
  tone: 'error' | 'warning';
  children: ReactNode;
}

export function Alert({ tone, children }: AlertProps) {
  return (
    <div className={`alert alert--${tone}`} role={tone === 'error' ? 'alert' : 'status'}>
      <TriangleAlert size={18} aria-hidden />
      <div>{children}</div>
    </div>
  );
}
