import './Field.css';

interface InlineDateFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
}

export function InlineDateField({ label, value, onChange }: InlineDateFieldProps) {
  return (
    <label className="inline-field">
      {label}{' '}
      <input
        type="date"
        className="input input--inline"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}
