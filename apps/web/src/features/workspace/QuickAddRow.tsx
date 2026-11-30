import type { ReactNode } from 'react';

interface QuickAddRowProps {
  media: ReactNode;
  title: string;
  description: string;
  onSelect: () => void;
  /** Atalhos à direita, ex.: reservar direto do resultado. */
  actions?: ReactNode;
}

export function QuickAddRow({ media, title, description, onSelect, actions }: QuickAddRowProps) {
  return (
    <div className="command__row">
      <button type="button" className="command__item" data-command-item onClick={onSelect}>
        {media}
        <span className="command__text">
          <strong>{title}</strong>
          <span className="muted small">{description}</span>
        </span>
      </button>
      {actions}
    </div>
  );
}
