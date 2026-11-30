import type { FormEvent, ReactNode } from 'react';
import './Form.css';

interface FormProps {
  onSubmit: (event: FormEvent) => Promise<void>;
  layout?: 'stacked' | 'inline';
  children: ReactNode;
}

/** Formulário sem a validação nativa: quem valida é o esquema Zod. */
export function Form({ onSubmit, layout = 'stacked', children }: FormProps) {
  return (
    <form
      noValidate
      className={layout === 'inline' ? 'form form--inline' : 'form'}
      onSubmit={(event) => void onSubmit(event)}
    >
      {children}
    </form>
  );
}

/** Campos empilhados fora de um <form> (ex.: dentro de um card). */
export function FormStack({ children }: { children: ReactNode }) {
  return <div className="form">{children}</div>;
}

export function FormRow({ children }: { children: ReactNode }) {
  return <div className="form__row">{children}</div>;
}

export function FormActions({ children }: { children: ReactNode }) {
  return <div className="form__actions">{children}</div>;
}
