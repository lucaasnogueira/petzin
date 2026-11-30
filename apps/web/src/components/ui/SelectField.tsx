import type { ComponentProps } from 'react';
import { FieldShell, type FieldBaseProps } from './FieldShell';

type SelectFieldProps = FieldBaseProps & Omit<ComponentProps<'select'>, keyof FieldBaseProps>;

export function SelectField({ label, error, hint, required, ...select }: SelectFieldProps) {
  return (
    <FieldShell label={label} error={error} hint={hint} required={required}>
      {(control) => <select className="input" {...control} {...select} />}
    </FieldShell>
  );
}
