import { useId, type ReactNode } from 'react';
import './Field.css';

/** Propriedades que ligam o controle ao rótulo e à mensagem. */
interface FieldControlProps {
  id: string;
  'aria-invalid': boolean;
  'aria-describedby'?: string;
}

export interface FieldBaseProps {
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
}

interface FieldShellProps extends FieldBaseProps {
  children: (control: FieldControlProps) => ReactNode;
}

/** Rótulo + controle + mensagem de erro, com ids e aria ligados corretamente. */
export function FieldShell({ label, error, hint, required, children }: FieldShellProps) {
  const id = useId();
  const messageId = `${id}-message`;
  const message = error ?? hint;

  return (
    <div className="field">
      <label htmlFor={id} className="field__label">
        {label}
        {required && <span aria-hidden> *</span>}
      </label>
      {children({
        id,
        'aria-invalid': Boolean(error),
        'aria-describedby': message ? messageId : undefined,
      })}
      {message && (
        <p
          id={messageId}
          className={error ? 'field__error' : 'field__hint'}
          role={error ? 'alert' : undefined}
        >
          {message}
        </p>
      )}
    </div>
  );
}
