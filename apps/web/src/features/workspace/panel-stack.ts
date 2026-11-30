import type { Panel } from './workspace-context';

export interface StackEntry {
  key: number;
  panel: Panel;
}

function isSameDetail(a: Panel, b: Panel): boolean {
  return 'id' in a && 'id' in b && a.type === b.type && a.id === b.id;
}

/** Empilha o painel; se o mesmo detalhe já estiver aberto, volta para ele em vez de duplicar. */
export function pushPanel(stack: StackEntry[], entry: StackEntry): StackEntry[] {
  const opened = stack.findIndex(({ panel }) => isSameDetail(panel, entry.panel));
  return opened >= 0 ? stack.slice(0, opened + 1) : [...stack, entry];
}

/** Fecha o painel e tudo que foi aberto a partir dele. */
export function closePanel(stack: StackEntry[], key: number): StackEntry[] {
  const index = stack.findIndex((entry) => entry.key === key);
  return index >= 0 ? stack.slice(0, index) : stack;
}
