import { Plus } from 'lucide-react';
import './QuickAddButton.css';
import { useWorkspace } from './workspace-context';

/** O "+" sempre à mão: no menu lateral e, no celular, flutuando sobre a tela. */
export function QuickAddButton() {
  const { openQuickAdd } = useWorkspace();
  return (
    <button
      type="button"
      className="quick-add"
      aria-label="Adicionar ou buscar"
      aria-keyshortcuts="Control+K"
      onClick={openQuickAdd}
    >
      <Plus size={22} aria-hidden />
      <span className="quick-add__label">Adicionar</span>
      <kbd>Ctrl K</kbd>
    </button>
  );
}
