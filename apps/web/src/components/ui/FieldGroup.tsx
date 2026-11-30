import { useId, type ReactNode } from 'react';
import './Field.css';

interface FieldGroupProps {
  label: string;
  error?: string;
  children: ReactNode;
}

/** Rótulo de um conjunto de controles (ex.: lista de checkboxes). */
export function FieldGroup({ label, error, children }: FieldGroupProps) {
  const id = useId();
  return (
    <div className="field" role="group" aria-labelledby={id}>
      <span id={id} className="field__label">
        {label}
        <span aria-hidden> *</span>
      </span>
      {children}
      {error && (
        <p className="field__error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
