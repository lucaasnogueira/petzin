import type { PetSummary } from '@/api/types';

/** Espelha a regra da API para avisar antes do envio: só cachorros dividem canil. */
export function canShareKennel(pets: Array<Pick<PetSummary, 'species'>>): boolean {
  return pets.length <= 1 || pets.every(({ species }) => species === 'DOG');
}

export const MAX_PETS_PER_KENNEL = 2;

/** Todos os pets, se couberem juntos num canil; senão nenhum, e o usuário escolhe. */
export function shareablePetIds(pets: PetSummary[]): number[] {
  const fits = pets.length <= MAX_PETS_PER_KENNEL && canShareKennel(pets);
  return fits ? pets.map(({ id }) => id) : [];
}
