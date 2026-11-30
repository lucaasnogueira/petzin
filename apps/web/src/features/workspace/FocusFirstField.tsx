import { useEffect, useRef } from 'react';

/** Leva o foco ao primeiro campo do painel assim que o conteúdo (carregado sob demanda) chega. */
export function FocusFirstField() {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    ref.current?.parentElement?.querySelector<HTMLElement>('input')?.focus();
  }, []);
  return <span ref={ref} hidden />;
}
