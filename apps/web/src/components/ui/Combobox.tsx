import { ChevronDown, Plus, X } from 'lucide-react';
import { useId, useRef, useState, type KeyboardEvent, type ReactNode, type UIEvent } from 'react';
import { IconButton } from './IconButton';
import './Combobox.css';
import { matchesSearch, searchable } from './combobox-search';
import { ComboboxOption } from './ComboboxOption';
import './Field.css';
import { useAnchoredPopover } from './use-anchored-popover';

/** Distância do fim da lista, em px, que já pede a próxima página. */
const LOAD_MORE_AT = 80;

export interface ComboboxItem {
  value: string;
  label: string;
  description?: string;
  media?: ReactNode;
}

/** Busca feita no servidor, para listas que não cabem de uma vez. */
export interface ComboboxRemote {
  onSearch: (text: string) => void;
  /** As opções ainda são as da busca anterior. */
  isLoading: boolean;
  hasMore: boolean;
  onLoadMore: () => void;
}

interface ComboboxCreate {
  label: (text: string) => string;
  description?: string;
  /** Oferece criar mesmo sem nada digitado. */
  always?: boolean;
  onCreate: (text: string) => void;
}

export interface ComboboxProps {
  id?: string;
  'aria-label'?: string;
  'aria-invalid'?: boolean;
  'aria-describedby'?: string;
  /** Vazio = nada escolhido. */
  value: string;
  /** Texto do valor quando ele pode não estar entre as opções carregadas. */
  valueLabel?: string;
  options: ComboboxItem[];
  onChange: (value: string) => void;
  placeholder?: string;
  clearable?: boolean;
  autoFocus?: boolean;
  remote?: ComboboxRemote;
  create?: ComboboxCreate;
}

/** Select com busca. Sem `remote`, filtra as próprias opções. */
export function Combobox({
  id,
  value,
  valueLabel,
  options,
  onChange,
  placeholder,
  clearable = false,
  autoFocus,
  remote,
  create,
  ...aria
}: ComboboxProps) {
  const fallbackId = useId();
  const baseId = id ?? fallbackId;
  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const [text, setText] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [active, setActive] = useState(0);
  useAnchoredPopover(isOpen, rootRef, listRef);

  const typed = text.trim();
  const visible =
    remote || typed === '' ? options : options.filter(({ label }) => matchesSearch(label, typed));
  const selectedLabel =
    options.find((option) => option.value === value)?.label ?? valueLabel ?? value;
  const isNew = !options.some(({ label }) => searchable(label) === searchable(typed));
  const canCreate = Boolean(create) && (create?.always || (typed !== '' && isNew));
  const count = visible.length + (canCreate ? 1 : 0);

  const updateText = (next: string) => {
    setText(next);
    setActive(0);
    remote?.onSearch(next.trim());
  };

  const open = () => {
    if (isOpen) return;
    updateText('');
    setIsOpen(true);
  };

  const close = () => {
    if (!isOpen) return;
    setIsOpen(false);
    updateText('');
  };

  const choose = (next: string) => {
    close();
    onChange(next);
  };

  const createTyped = () => {
    close();
    create?.onCreate(typed);
  };

  const selectActive = () => {
    const option = visible.at(active);
    if (option) choose(option.value);
    else if (canCreate) createTyped();
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowUp': {
        event.preventDefault();
        const step = event.key === 'ArrowDown' ? 1 : -1;
        if (!isOpen) open();
        else if (count > 0) setActive((active + step + count) % count);
        break;
      }
      case 'Enter':
        // Fechado, Enter envia o formulário como em qualquer campo.
        if (!isOpen) break;
        event.preventDefault();
        if (!remote?.isLoading) selectActive();
        break;
      case 'Escape':
        if (!isOpen) break;
        // Fecha só a lista, não o painel em volta.
        event.preventDefault();
        close();
        break;
    }
  };

  const handleScroll = ({ currentTarget: list }: UIEvent<HTMLUListElement>) => {
    const remaining = list.scrollHeight - list.scrollTop - list.clientHeight;
    if (remaining < LOAD_MORE_AT && remote?.hasMore && !remote.isLoading) remote.onLoadMore();
  };

  const showsClear = clearable && value !== '';

  return (
    <div ref={rootRef} className={`combobox ${showsClear ? 'combobox--clearable' : ''}`}>
      <input
        {...aria}
        id={id}
        type="text"
        className="input"
        role="combobox"
        aria-expanded={isOpen}
        aria-autocomplete="list"
        aria-controls={`${baseId}-list`}
        aria-activedescendant={isOpen && count > 0 ? `${baseId}-option-${active}` : undefined}
        autoComplete="off"
        spellCheck={false}
        autoFocus={autoFocus}
        // Aberto, o campo vira a busca e o valor atual fica como dica.
        placeholder={isOpen && selectedLabel ? selectedLabel : placeholder}
        value={isOpen ? text : selectedLabel}
        onChange={(event) => {
          setIsOpen(true);
          updateText(event.target.value);
        }}
        onClick={open}
        onBlur={close}
        onKeyDown={handleKeyDown}
      />
      {showsClear && (
        <span className="combobox__clear" onMouseDown={(event) => event.preventDefault()}>
          <IconButton label="Limpar" onClick={() => choose('')}>
            <X size={16} />
          </IconButton>
        </span>
      )}
      <ChevronDown className="combobox__chevron" size={16} aria-hidden />
      {isOpen && (
        <ul
          ref={listRef}
          id={`${baseId}-list`}
          className="combobox__list"
          role="listbox"
          popover="manual"
          aria-label={aria['aria-label'] ?? 'Opções'}
          onScroll={handleScroll}
        >
          {visible.map((option, index) => (
            <ComboboxOption
              key={option.value}
              id={`${baseId}-option-${index}`}
              isActive={active === index}
              isSelected={option.value === value}
              media={option.media}
              label={option.label}
              description={option.description}
              onHover={() => setActive(index)}
              onSelect={() => choose(option.value)}
            />
          ))}
          {create && canCreate && (
            <ComboboxOption
              id={`${baseId}-option-${visible.length}`}
              isActive={active === visible.length}
              media={
                <span className="combobox__new">
                  <Plus size={18} aria-hidden />
                </span>
              }
              label={create.label(typed)}
              description={create.description}
              onHover={() => setActive(visible.length)}
              onSelect={createTyped}
            />
          )}
          {count === 0 && (
            <li className="combobox__status" role="presentation">
              {remote?.isLoading ? 'Buscando...' : 'Nada encontrado'}
            </li>
          )}
        </ul>
      )}
    </div>
  );
}
