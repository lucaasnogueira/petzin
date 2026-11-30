import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRef } from 'react';
import { ownersApi } from '@/api/owners';
import { petsApi } from '@/api/pets';
import { queryKeys } from '@/api/query-keys';
import type { OwnerDetail, OwnerInput, Pet } from '@/api/types';
import { toPetInput, type FamilyPet } from './family.schema';

interface Family {
  owner: OwnerInput;
  pets: FamilyPet[];
}

/** O tutor foi salvo, mas algum pet não: a tela continua daqui, sem duplicar nada. */
export class PetsNotSavedError extends Error {
  constructor(
    readonly pending: FamilyPet[],
    readonly reason: unknown,
  ) {
    super(
      `O tutor foi salvo, mas ${pending[0].name} não. ` +
        (reason instanceof Error ? reason.message : ''),
    );
    this.name = 'PetsNotSavedError';
  }
}

/**
 * Salva o tutor e depois cada pet (a API tem um endpoint para cada). O que já foi gravado fica
 * guardado: tentar de novo atualiza o mesmo tutor e envia só os pets que faltam.
 */
export function useSaveFamily(ownerId?: number) {
  const queryClient = useQueryClient();
  const savedOwnerId = useRef(ownerId);
  const savedPets = useRef<Pet[]>([]);

  return useMutation({
    mutationFn: async ({ owner, pets }: Family): Promise<OwnerDetail> => {
      const saved = savedOwnerId.current
        ? await ownersApi.update(savedOwnerId.current, owner)
        : await ownersApi.create(owner);
      savedOwnerId.current = saved.id;

      for (const [index, pet] of pets.entries()) {
        try {
          savedPets.current.push(await petsApi.create(toPetInput(pet, saved.id)));
        } catch (error) {
          throw new PetsNotSavedError(pets.slice(index), error);
        }
      }
      return savedPets.current.length > 0
        ? { ...saved, pets: savedPets.current, petsCount: savedPets.current.length }
        : saved;
    },
    // Mesmo com falha no meio, o que foi gravado precisa aparecer.
    // Telefone e nome aparecem em pets e reservas: tudo que mostra o tutor é recarregado.
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.owners.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.pets.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.reservations.all }),
      ]),
  });
}
