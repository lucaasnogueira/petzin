import type { ReactNode } from 'react';
import './IconButton.css';

interface IconButtonProps {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  variant?: 'ghost' | 'outline';
  children: ReactNode;
}

/** Botão só com ícone: o rótulo é obrigatório para leitores de tela. */
export function IconButton({
  label,
  onClick,
  disabled,
  variant = 'ghost',
  children,
}: IconButtonProps) {
  return (
    <button
      type="button"
      className={`icon-button icon-button--${variant}`}
      title={label}
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
