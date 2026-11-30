import { PawPrint, TriangleAlert } from 'lucide-react';
import type { ReactNode } from 'react';
import './IdentityCard.css';

interface IdentityCardProps {
  media: ReactNode;
  title: string;
  subtitle?: ReactNode;
  /** Algo que a equipe precisa ver antes de tudo (ex.: alergia). */
  notice?: string;
  facts: Array<[term: string, value: ReactNode]>;
  actions: ReactNode;
}

/** Cartão de um pet, tutor ou reserva, na mesma linguagem do cartão de hospedagem. */
export function IdentityCard({
  media,
  title,
  subtitle,
  notice,
  facts,
  actions,
}: IdentityCardProps) {
  return (
    <div className="identity">
      <div className="identity__top">
        <PawPrint className="identity__paw" aria-hidden />
        <div className="identity__media">{media}</div>
        <div>
          <h1>{title}</h1>
          {subtitle && <p className="muted">{subtitle}</p>}
        </div>
      </div>
      {notice && (
        <p className="identity__notice">
          <TriangleAlert size={18} aria-hidden /> {notice}
        </p>
      )}
      <dl className="identity__facts">
        {facts.map(([term, value]) => (
          <div key={term}>
            <dt>{term}</dt>
            <dd className="multiline">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="identity__actions">{actions}</div>
    </div>
  );
}
