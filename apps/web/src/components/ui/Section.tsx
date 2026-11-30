import type { ReactNode } from 'react';
import './Section.css';

interface SectionProps {
  title: string;
  /** Complemento à direita do título. */
  actions?: ReactNode;
  children: ReactNode;
}

/** Trecho de um fluxo contínuo, separado do anterior por uma linha. */
export function Section({ title, actions, children }: SectionProps) {
  return (
    <section className="section">
      <header className="section__header">
        <h2>{title}</h2>
        {actions}
      </header>
      {children}
    </section>
  );
}
