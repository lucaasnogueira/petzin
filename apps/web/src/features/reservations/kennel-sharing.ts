import type { PetSummary } from '@/api/types';

/** Espelha a regra da API para avisar antes do envio: só cachorros dividem canil. */
export function canShareKennel(pets: Array<Pick<PetSummary, 'species'>>): boolean {
  return pets.length <= 1 || pets.every(({ species }) => species === 'DOG');
}
