import { createContext, useContext } from 'react';

export type ToastTone = 'success' | 'error';
type Notify = (message: string, tone?: ToastTone) => void;

export const ToastContext = createContext<Notify | null>(null);

export function useToast(): Notify {
  const notify = useContext(ToastContext);
  if (!notify) throw new Error('useToast precisa estar dentro de <ToastProvider>');
  return notify;
}
