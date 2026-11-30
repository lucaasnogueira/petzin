import { Link } from 'react-router';
import { EmptyState } from '../ui/EmptyState';

export function NotFoundPage() {
  return <EmptyState title="Página não encontrada" action={<Link to="/">Voltar ao painel</Link>} />;
}
