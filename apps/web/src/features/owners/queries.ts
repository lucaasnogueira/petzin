import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ownersApi, type OwnersQuery } from '@/api/owners';
import { queryKeys } from '@/api/query-keys';
import type { OwnerInput } from '@/api/types';

export function useOwners(query: OwnersQuery) {
  return useQuery({
    queryKey: queryKeys.owners.list(query),
    queryFn: () => ownersApi.list(query),
    placeholderData: keepPreviousData,
  });
}

/** Sem id, a consulta fica desligada (ex.: nenhum tutor selecionado). */
export function useOwner(id: number | undefined) {
  return useQuery({
    queryKey: queryKeys.owners.detail(id ?? 0),
    queryFn: () => ownersApi.get(id ?? 0),
    enabled: id !== undefined,
  });
}

/** Cria o tutor ou, com id, atualiza o existente. */
export function useSaveOwner(id?: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: OwnerInput) => (id ? ownersApi.update(id, input) : ownersApi.create(input)),
    // Telefone e nome aparecem em pets e reservas: tudo que mostra o tutor é recarregado.
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.owners.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.pets.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.reservations.all }),
      ]),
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
