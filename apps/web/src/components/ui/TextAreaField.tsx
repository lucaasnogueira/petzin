import type { ComponentProps } from 'react';
import { FieldShell, type FieldBaseProps } from './FieldShell';

type TextAreaFieldProps = FieldBaseProps & Omit<ComponentProps<'textarea'>, keyof FieldBaseProps>;

export function TextAreaField({ label, error, hint, required, ...textarea }: TextAreaFieldProps) {
  return (
    <FieldShell label={label} error={error} hint={hint} required={required}>
      {(control) => <textarea className="input" rows={3} {...control} {...textarea} />}
    </FieldShell>
  );
}
