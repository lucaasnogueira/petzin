import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useLocation } from 'react-router';
import { closePanel, pushPanel, type StackEntry } from './panel-stack';
import { QuickAdd } from './QuickAdd';
import { WorkspaceContext, type Panel } from './workspace-context';
import { WorkspacePanel } from './WorkspacePanel';

/**
 * Painéis empilhados sobre a página atual. Eles são renderizados fora da página (e não dentro de
 * quem os abriu), então um formulário pode abrir outro sem aninhar <form>.
 */
export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [stack, setStack] = useState<StackEntry[]>([]);
  const [quickAdd, setQuickAdd] = useState(false);
  const nextKey = useRef(0);
  const { pathname } = useLocation();

  const open = useCallback((panel: Panel) => {
    setQuickAdd(false);
    const entry = { key: nextKey.current++, panel };
    setStack((current) => pushPanel(current, entry));
  }, []);
  const openQuickAdd = useCallback(() => setQuickAdd(true), []);
  const workspace = useMemo(() => ({ open, openQuickAdd }), [open, openQuickAdd]);

  // Ir para outra página encerra o que estava aberto por cima da anterior.
  useEffect(() => {
    setStack([]);
    setQuickAdd(false);
  }, [pathname]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 'k') return;
      event.preventDefault();
      setQuickAdd((current) => !current);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <WorkspaceContext value={workspace}>
      {children}
      {stack.map(({ key, panel }) => (
        <WorkspacePanel
          key={key}
          panel={panel}
          onClose={() => setStack((current) => closePanel(current, key))}
          onCloseAll={() => setStack([])}
        />
      ))}
      {quickAdd && <QuickAdd onClose={() => setQuickAdd(false)} />}
    </WorkspaceContext>
  );
}
