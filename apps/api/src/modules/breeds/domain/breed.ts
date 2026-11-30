import type { Species } from '../../pets/domain/pet';

export interface Breed {
  id: number;
  species: Species;
  name: string;
}

export interface BreedWithPetsCount extends Breed {
  petsCount: number;
}
