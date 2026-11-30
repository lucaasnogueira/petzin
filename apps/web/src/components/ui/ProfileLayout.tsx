import type { ReactNode } from 'react';
import './ProfileLayout.css';

interface ProfileLayoutProps {
  /** Cartão de identidade, sempre à vista. */
  card: ReactNode;
  children: ReactNode;
}

/** Detalhe de um cadastro: quem é, à esquerda; o que aconteceu, à direita. */
export function ProfileLayout({ card, children }: ProfileLayoutProps) {
  return (
    <div className="profile">
      <div className="profile__layout">
        <aside className="profile__aside">{card}</aside>
        <div className="profile__flow">{children}</div>
      </div>
    </div>
  );
}
