import { Check } from 'lucide-react';
import { useEffect, useRef, type ReactNode } from 'react';

interface ComboboxOptionProps {
  id: string;
  isActive: boolean;
  isSelected?: boolean;
  media?: ReactNode;
  label: string;
  description?: string;
  onHover: () => void;
  onSelect: () => void;
}

export function ComboboxOption({
  id,
  isActive,
  isSelected = false,
  media,
  label,
  description,
  onHover,
  onSelect,
}: ComboboxOptionProps) {
  const ref = useRef<HTMLLIElement>(null);

  // Navegando pelas setas, a opção ativa acompanha a rolagem.
  useEffect(() => {
    if (isActive) ref.current?.scrollIntoView?.({ block: 'nearest' });
  }, [isActive]);

  return (
    <li
      ref={ref}
      id={id}
      role="option"
      aria-selected={isSelected}
      className={`combobox__option ${isActive ? 'is-active' : ''}`}
      // Sem isto o campo perderia o foco e a lista fecharia antes do clique.
      onMouseDown={(event) => event.preventDefault()}
      onMouseMove={onHover}
      onClick={onSelect}
    >
      {media}
      <span className="combobox__text">
        <span>{label}</span>
        {description && <span className="muted small">{description}</span>}
      </span>
      {isSelected && <Check size={18} aria-hidden />}
    </li>
  );
}
