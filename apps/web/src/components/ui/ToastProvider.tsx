import { CircleCheck, TriangleAlert } from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { ToastContext, type ToastTone } from './toast-context';
import './Toast.css';

const VISIBLE_MS = { success: 4000, error: 7000 };
const icons = { success: CircleCheck, error: TriangleAlert };

interface ToastItem {
  id: string;
  tone: ToastTone;
  message: string;
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const listRef = useRef<HTMLDivElement>(null);

  // Diálogos abertos ficam na camada superior do navegador; reabrir o popover a cada aviso o
  // coloca acima deles.
  useEffect(() => {
    const list = listRef.current;
    if (!list?.showPopover || toasts.length === 0) return;
    list.hidePopover();
    list.showPopover();
  }, [toasts]);

  const notify = useCallback((message: string, tone: ToastTone = 'success') => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((current) => [...current, { id, tone, message }]);
    setTimeout(
      () => setToasts((current) => current.filter((toast) => toast.id !== id)),
      VISIBLE_MS[tone],
    );
  }, []);

  return (
    <ToastContext value={notify}>
      {children}
      <div ref={listRef} className="toasts" popover="manual" aria-live="polite">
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
