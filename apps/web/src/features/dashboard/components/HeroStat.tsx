interface HeroStatProps {
  label: string;
  /** Ausente enquanto carrega. */
  value?: number;
  detail?: string;
}

export function HeroStat({ label, value, detail }: HeroStatProps) {
  return (
    <div className="hero__stat">
      <dt>{label}</dt>
      <dd>
        {value ?? '—'}
        {detail && <small> {detail}</small>}
      </dd>
    </div>
  );
}
