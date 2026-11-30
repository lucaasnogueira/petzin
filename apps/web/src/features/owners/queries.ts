import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { ownersApi, type OwnersQuery } from '@/api/owners';
import { queryKeys } from '@/api/query-keys';
import { toRemote, useOptionsSearch } from '@/hooks/use-remote-options';
import { nextPage } from '@/lib/next-page';

const OPTIONS_PAGE_SIZE = 20;

export function useOwners(query: OwnersQuery) {
  return useQuery({
    queryKey: queryKeys.owners.list(query),
    queryFn: () => ownersApi.list(query),
    placeholderData: keepPreviousData,
  });
}

/** Tutores para o select, página a página. */
export function useOwnerOptions() {
  const searching = useOptionsSearch();
  const query: OwnersQuery = { search: searching.search, pageSize: OPTIONS_PAGE_SIZE };
  const result = useInfiniteQuery({
    queryKey: queryKeys.owners.options(query),
    queryFn: ({ pageParam }) => ownersApi.list({ ...query, page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: nextPage,
    enabled: searching.enabled,
  });
  return toRemote(result, searching);
}

/** Sem id, a consulta fica desligada (ex.: nenhum tutor selecionado). */
export function useOwner(id: number | undefined) {
  return useQuery({
    queryKey: queryKeys.owners.detail(id ?? 0),
    queryFn: () => ownersApi.get(id ?? 0),
    enabled: id !== undefined,
  });
}

export function useDeleteOwner() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ownersApi.remove,
    // Só as listas: recarregar o detalhe do tutor removido daria 404.
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.owners.lists }),
  });
}
