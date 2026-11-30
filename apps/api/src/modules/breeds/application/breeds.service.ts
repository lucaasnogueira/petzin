import { Injectable } from '@nestjs/common';
import { type Page, type PageRequest, toPage } from '../../../common/application/pagination';
import { NotFoundError } from '../../../common/domain/domain.errors';
import type { Species } from '../../pets/domain/pet';
import type { Breed, BreedWithPetsCount } from '../domain/breed';
import { breedInUse } from '../domain/breed.errors';
import { uniqueNames } from '../domain/unique-names';
import { type BreedFilter, BreedsRepository } from './breeds.repository';

export interface BreedsCreated {
  created: Breed[];
  /** Quantas da lista já existiam (ou vieram repetidas). */
  skipped: number;
}

@Injectable()
export class BreedsService {
  constructor(private readonly breeds: BreedsRepository) {}

  async list(query: BreedFilter & PageRequest): Promise<Page<BreedWithPetsCount>> {
    return toPage(await this.breeds.findPage(query), query);
  }

  /** Cadastro em lote e idempotente: o que já existe é ignorado, o resto entra. */
  async createMany(species: Species, names: string[]): Promise<BreedsCreated> {
    const created = await this.breeds.createMissing(species, uniqueNames(names));
    return { created, skipped: names.length - created.length };
  }

  /** Os pets da raça acompanham o novo nome (ON UPDATE CASCADE). */
  async rename(id: number, name: string): Promise<BreedWithPetsCount> {
    if (!(await this.breeds.rename(id, name))) throw new NotFoundError('BREED', id);
    return this.getById(id);
  }

  async remove(id: number): Promise<void> {
    const { petsCount } = await this.getById(id);
    if (petsCount > 0) throw breedInUse(petsCount);
    if (!(await this.breeds.delete(id))) throw new NotFoundError('BREED', id);
  }

  private async getById(id: number): Promise<BreedWithPetsCount> {
    const breed = await this.breeds.findById(id);
    if (!breed) throw new NotFoundError('BREED', id);
    return breed;
  }
}
