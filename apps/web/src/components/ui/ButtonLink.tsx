import type { ReactNode } from 'react';
import { Link } from 'react-router';
import './Button.css';

interface ButtonLinkProps {
  to: string;
  icon?: ReactNode;
  children: ReactNode;
}

/** Navegação com aparência de botão: continua sendo um link (abre em nova aba, etc.). */
export function ButtonLink({ to, icon, children }: ButtonLinkProps) {
  return (
    <Link to={to} className="btn btn--primary btn--md">
      {icon}
      {children}
    </Link>
  );
}
