import { Search, X } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { IconButton } from '@/components/ui/IconButton';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { useOwners } from '../owners/queries';
import { usePets } from '../pets/queries';
import './QuickAdd.css';
import { QuickAddActions } from './QuickAddActions';
import { QuickAddResults } from './QuickAddResults';

const MAX_RESULTS = 5;

/** Um lugar só para achar ou criar qualquer coisa, sem sair da tela atual. */
export function QuickAdd({ onClose }: { onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [text, setText] = useState('');
  const typed = text.trim();
  const search = useDebouncedValue(typed, 200);
  const pets = usePets({ search, pageSize: MAX_RESULTS });
  const owners = useOwners({ search, pageSize: MAX_RESULTS });
  const isSettled = typed === search && !pets.isFetching && !owners.isFetching;

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    inputRef.current?.focus();
    return () => dialog?.close();
  }, []);

  const items = () =>
    Array.from(dialogRef.current?.querySelectorAll<HTMLButtonElement>('[data-command-item]') ?? []);

  /** Enter abre o primeiro resultado, mas só depois que a busca termina. */
  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (typed === '' || isSettled) items()[0]?.click();
  };

  const handleArrows = (event: KeyboardEvent) => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    const buttons = items();
    const current = buttons.findIndex((button) => button === document.activeElement);
    const next = current + (event.key === 'ArrowDown' ? 1 : -1);
    (buttons[next] ?? inputRef.current)?.focus();
  };

  return (
    <dialog
      ref={dialogRef}
      className="command"
      aria-label="Adicionar ou buscar"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
      onKeyDown={handleArrows}
    >
      <form className="command__search" onSubmit={handleSubmit}>
        <Search size={20} aria-hidden />
        <input
          ref={inputRef}
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Buscar pet ou tutor, ou criar um novo"
          aria-label="Buscar ou criar"
          autoComplete="off"
        />
        <IconButton label="Fechar" onClick={onClose}>
          <X size={18} />
        </IconButton>
      </form>
      <div className="command__body">
        {typed !== '' && (
          <QuickAddResults pets={pets.data?.data ?? []} owners={owners.data?.data ?? []} />
        )}
        <QuickAddActions name={typed} />
      </div>
    </dialog>
  );
}
