import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Page } from '@/api/types';
import { Button } from './Button';
import './Pagination.css';

interface PaginationProps {
  meta: Page<unknown>['meta'];
  onChange: (page: number) => void;
}

export function Pagination({ meta, onChange }: PaginationProps) {
  if (meta.totalPages <= 1) return null;
  return (
    <nav className="pagination" aria-label="Paginação">
      <Button
        variant="ghost"
        size="sm"
        disabled={meta.page <= 1}
        onClick={() => onChange(meta.page - 1)}
        icon={<ChevronLeft size={16} aria-hidden />}
      >
        Anterior
      </Button>
      <span className="muted">
        Página {meta.page} de {meta.totalPages} · {meta.total} registros
      </span>
      <Button
        variant="ghost"
        size="sm"
        disabled={meta.page >= meta.totalPages}
        onClick={() => onChange(meta.page + 1)}
      >
        Próxima <ChevronRight size={16} aria-hidden />
      </Button>
    </nav>
  );
}
