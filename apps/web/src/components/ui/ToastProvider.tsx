import { CircleCheck, TriangleAlert } from 'lucide-react';
import { useCallback, useState, type ReactNode } from 'react';
import { ToastContext, type ToastTone } from './toast-context';
import './Toast.css';

const VISIBLE_MS = 4000;
const icons = { success: CircleCheck, error: TriangleAlert };

interface ToastItem {
  id: string;
  tone: ToastTone;
  message: string;
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const notify = useCallback((message: string, tone: ToastTone = 'success') => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((current) => [...current, { id, tone, message }]);
    setTimeout(
      () => setToasts((current) => current.filter((toast) => toast.id !== id)),
      VISIBLE_MS,
    );
  }, []);

  return (
    <ToastContext value={notify}>
      {children}
      <div className="toasts" aria-live="polite">
        {toasts.map(({ id, tone, message }) => {
          const Icon = icons[tone];
          return (
            <div key={id} className={`toast toast--${tone}`}>
              <Icon size={18} aria-hidden />
              {message}
            </div>
          );
        })}
      </div>
    </ToastContext>
  );
}
