import { X } from 'lucide-react';
import { useEffect, useId, useRef, type ReactNode } from 'react';
import { IconButton } from './IconButton';
import './Drawer.css';

interface DrawerProps {
  title: string;
  size?: 'md' | 'lg' | 'wide';
  /** O conteúdo ocupa o painel inteiro, sem margem. */
  flush?: boolean;
  actions?: ReactNode;
  /** Leva o foco ao primeiro campo, em vez de ao botão de fechar. */
  focusFirstField?: boolean;
  onRequestClose: () => void;
  /** O navegador fechou por conta própria (ex.: dois Esc seguidos). */
  onForcedClose: () => void;
  /** Algum campo do conteúdo mudou. */
  onEdit?: () => void;
  children: ReactNode;
}

/** Painel centralizado sobre <dialog> nativo: vários podem ficar empilhados. */
export function Drawer({
  title,
  size = 'md',
  flush = false,
  actions,
  focusFirstField = false,
  onRequestClose,
  onForcedClose,
  onEdit,
  children,
}: DrawerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.showModal();
    if (focusFirstField) {
      dialog.querySelector<HTMLElement>('.drawer__body input')?.focus();
    }
    // Fechar ao desmontar devolve o foco para quem abriu.
    return () => dialog.close();
  }, [focusFirstField]);

  return (
    <dialog
      ref={dialogRef}
      className={`drawer drawer--${size}`}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onRequestClose();
      }}
      onClose={(event) => {
        if (!event.currentTarget.open) onForcedClose();
      }}
      onMouseDown={(event) => event.target === event.currentTarget && onRequestClose()}
    >
      <header className="drawer__header">
        <h2 id={titleId}>{title}</h2>
        {actions}
        <IconButton label="Fechar" onClick={onRequestClose}>
          <X size={20} />
        </IconButton>
      </header>
      <div className={`drawer__body ${flush ? 'drawer__body--flush' : ''}`} onChange={onEdit}>
        {children}
      </div>
    </dialog>
  );
}
