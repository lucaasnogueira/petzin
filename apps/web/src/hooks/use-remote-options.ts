import type { InfiniteData, UseInfiniteQueryResult } from '@tanstack/react-query';
import { useState } from 'react';
import type { Page } from '@/api/types';
import { useDebouncedValue } from './use-debounced-value';

const SEARCH_DELAY_MS = 200;

/** Texto buscado no select, já com atraso para não consultar a cada tecla. */
export function useOptionsSearch() {
  const [text, setText] = useState('');
  // Só consulta depois que o select é aberto pela primeira vez.
  const [enabled, setEnabled] = useState(false);
  const onSearch = (next: string) => {
    setText(next);
    setEnabled(true);
  };
  return { text, search: useDebouncedValue(text, SEARCH_DELAY_MS), enabled, onSearch };
}

/** Liga uma consulta paginada ao `remote` do Combobox: rolar a lista traz mais. */
export function toRemote<T>(
  query: UseInfiniteQueryResult<InfiniteData<Page<T>>>,
  { text, search, onSearch }: ReturnType<typeof useOptionsSearch>,
) {
  return {
    items: query.data?.pages.flatMap(({ data }) => data) ?? [],
    remote: {
      onSearch,
      isLoading: text !== search || query.isFetching,
      hasMore: query.hasNextPage,
      onLoadMore: () => void query.fetchNextPage(),
    },
  };
}
