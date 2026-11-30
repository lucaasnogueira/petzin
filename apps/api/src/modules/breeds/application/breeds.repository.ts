import type { PageRequest, PageSlice } from '../../../common/application/pagination';
import type { Species } from '../../pets/domain/pet';
import type { Breed, BreedWithPetsCount } from '../domain/breed';

export interface BreedFilter {
  search?: string;
  species?: Species;
}

export abstract class BreedsRepository {
  abstract findPage(filter: BreedFilter & PageRequest): Promise<PageSlice<BreedWithPetsCount>>;
  abstract findById(id: number): Promise<BreedWithPetsCount | undefined>;
  /** Sem diferenciar maiúsculas: "labrador" encontra "Labrador". */
  abstract findByName(species: Species, name: string): Promise<Breed | undefined>;
  /** Insere as que ainda não existem e devolve só as inseridas. */
  abstract createMissing(species: Species, names: string[]): Promise<Breed[]>;
  abstract rename(id: number, name: string): Promise<boolean>;
  abstract delete(id: number): Promise<boolean>;
}
