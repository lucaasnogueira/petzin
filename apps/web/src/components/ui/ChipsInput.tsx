import { X } from 'lucide-react';
import type { ClipboardEvent, KeyboardEvent } from 'react';
import './ChipsInput.css';
import { IconButton } from './IconButton';
import { mergeNames, splitNames } from './split-names';

interface ChipsInputProps {
  label: string;
  placeholder?: string;
  value: string[];
  onChange: (value: string[]) => void;
  /** Texto ainda não transformado em item. */
  draft: string;
  onDraftChange: (draft: string) => void;
}

/** Vários nomes em um campo: Enter ou vírgula separa; colar uma lista cria todos. */
export function ChipsInput({
  label,
  placeholder,
  value,
  onChange,
  draft,
  onDraftChange,
}: ChipsInputProps) {
  const add = (text: string) => {
    onChange(mergeNames(value, splitNames(text)));
    onDraftChange('');
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    // Enter com o campo vazio segue o padrão e envia o formulário.
    if ((event.key === 'Enter' && draft.trim() !== '') || event.key === ',') {
      event.preventDefault();
      add(draft);
    } else if (event.key === 'Backspace' && draft === '') {
      onChange(value.slice(0, -1));
    }
  };

  const handlePaste = (event: ClipboardEvent) => {
    const pasted = event.clipboardData.getData('text');
    if (splitNames(pasted).length < 2) return;
    event.preventDefault();
    add(`${draft}${pasted}`);
  };

  return (
    <label className="chips">
      {value.map((name) => (
        <span key={name} className="chips__chip">
          {name}
          <IconButton
            label={`Tirar ${name}`}
            onClick={() => onChange(value.filter((item) => item !== name))}
          >
            <X size={14} />
          </IconButton>
        </span>
      ))}
      <input
        aria-label={label}
        placeholder={value.length === 0 ? placeholder : undefined}
        value={draft}
        autoComplete="off"
        onChange={(event) => onDraftChange(event.target.value)}
        onKeyDown={handleKeyDown}
        onPaste={handlePaste}
      />
    </label>
  );
}
