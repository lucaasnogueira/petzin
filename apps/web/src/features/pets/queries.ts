import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { petsApi, type PetsQuery } from '@/api/pets';
import { queryKeys } from '@/api/query-keys';
import type { PetInput } from '@/api/types';

const PET_RESERVATIONS_PAGE_SIZE = 10;

export function usePets(query: PetsQuery) {
  return useQuery({
    queryKey: queryKeys.pets.list(query),
    queryFn: () => petsApi.list(query),
    placeholderData: keepPreviousData,
  });
}

/** Pets de um tutor para seleção. Sem tutor escolhido, a consulta fica desligada. */
export function useOwnerPets(ownerId: number | undefined) {
  const query: PetsQuery = { ownerId, pageSize: 100 };
  return useQuery({
    queryKey: queryKeys.pets.list(query),
    queryFn: () => petsApi.list(query),
    select: (page) => page.data,
    enabled: ownerId !== undefined,
  });
}

export function usePet(id: number) {
  return useQuery({ queryKey: queryKeys.pets.detail(id), queryFn: () => petsApi.get(id) });
}

export function usePetReservations(id: number, page: number) {
  const query = { page, pageSize: PET_RESERVATIONS_PAGE_SIZE };
  return useQuery({
    queryKey: queryKeys.pets.reservations(id, query),
    queryFn: () => petsApi.reservations(id, query),
    placeholderData: keepPreviousData,
  });
}

/** Cria o pet ou, com id, atualiza o existente (o tutor não muda pela edição). */
export function useSavePet(id?: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ ownerId, ...changes }: PetInput) =>
      id ? petsApi.update(id, changes) : petsApi.create({ ownerId, ...changes }),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.pets.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.owners.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.reservations.all }),
      ]),
  });
}

export function useDeletePet() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: petsApi.remove,
    // Só as listas de pets: recarregar o detalhe do pet removido daria 404.
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.pets.lists }),
        queryClient.invalidateQueries({ queryKey: queryKeys.owners.all }),
      ]),
  });
}
