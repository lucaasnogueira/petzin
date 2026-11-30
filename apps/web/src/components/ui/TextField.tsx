import type { ComponentProps } from 'react';
import { FieldShell, type FieldBaseProps } from './FieldShell';

type TextFieldProps = FieldBaseProps & Omit<ComponentProps<'input'>, keyof FieldBaseProps>;

export function TextField({ label, error, hint, required, ...input }: TextFieldProps) {
  return (
    <FieldShell label={label} error={error} hint={hint} required={required}>
      {(control) => <input className="input" {...control} {...input} />}
    </FieldShell>
  );
}
