import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { breedsApi, type BreedsQuery } from '@/api/breeds';
import { queryKeys } from '@/api/query-keys';
import type { Species } from '@/api/types';
import { toRemote, useOptionsSearch } from '@/hooks/use-remote-options';
import { nextPage } from '@/lib/next-page';

const OPTIONS_PAGE_SIZE = 30;

export function useBreeds(query: BreedsQuery) {
  return useQuery({
    queryKey: queryKeys.breeds.list(query),
    queryFn: () => breedsApi.list(query),
    placeholderData: keepPreviousData,
  });
}

/** Raças de uma espécie para o select, página a página. */
export function useBreedOptions(species: Species) {
  const searching = useOptionsSearch();
  const query: BreedsQuery = { species, search: searching.search, pageSize: OPTIONS_PAGE_SIZE };
  const result = useInfiniteQuery({
    queryKey: queryKeys.breeds.options(query),
    queryFn: ({ pageParam }) => breedsApi.list({ ...query, page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: nextPage,
    enabled: searching.enabled,
  });
  return toRemote(result, searching);
}

export function useCreateBreeds() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: breedsApi.createMany,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.breeds.all }),
  });
}

export function useRenameBreed() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, name }: { id: number; name: string }) => breedsApi.rename(id, name),
    // O nome da raça aparece em pets, tutores e reservas.
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.breeds.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.pets.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.owners.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.reservations.all }),
      ]),
  });
}

export function useDeleteBreed() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: breedsApi.remove,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.breeds.all }),
  });
}
