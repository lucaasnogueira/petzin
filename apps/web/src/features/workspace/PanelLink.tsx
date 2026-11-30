import type { MouseEvent, ReactNode } from 'react';
import { Link } from 'react-router';
import { useWorkspace } from './workspace-context';

const paths = { owner: '/owners', pet: '/pets' };

interface PanelLinkProps {
  type: keyof typeof paths;
  id: number;
  children: ReactNode;
}

/** Abre o detalhe num painel; Ctrl+clique e botão do meio continuam abrindo a página. */
export function PanelLink({ type, id, children }: PanelLinkProps) {
  const { open } = useWorkspace();

  const handleClick = (event: MouseEvent) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    open({ type, id });
  };

  return (
    <Link to={`${paths[type]}/${id}`} onClick={handleClick}>
      {children}
    </Link>
  );
}
