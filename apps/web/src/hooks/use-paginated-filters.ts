import { useState } from 'react';

/** Estado de uma lista filtrada: mudar qualquer filtro volta para a primeira página. */
export function usePaginatedFilters<T extends object>(initialFilters: T) {
  const [filters, setFilters] = useState(initialFilters);
  const [page, setPage] = useState(1);

  const updateFilters = (changes: Partial<T>) => {
    setFilters((current) => ({ ...current, ...changes }));
    setPage(1);
  };

  return { filters, updateFilters, page, setPage };
}
