import { Injectable } from '@nestjs/common';
import { hasChanges } from '../../../common/application/has-changes';
import { type Page, type PageRequest, toPage } from '../../../common/application/pagination';
import { NotFoundError } from '../../../common/domain/domain.errors';
import type { OwnerDetails, OwnerWithPetsCount } from '../domain/owner';
import { ownerHasPets } from '../domain/owner.errors';
import { type OwnerData, type OwnerFilter, OwnersRepository } from './owners.repository';

@Injectable()
export class OwnersService {
  constructor(private readonly owners: OwnersRepository) {}

  async list(query: OwnerFilter & PageRequest): Promise<Page<OwnerWithPetsCount>> {
    return toPage(await this.owners.findPage(query), query);
  }

  async getById(id: number): Promise<OwnerDetails> {
    const owner = await this.owners.findById(id);
    if (!owner) throw new NotFoundError('OWNER', id);
    return owner;
  }

  async create(data: OwnerData): Promise<OwnerDetails> {
    const { id } = await this.owners.create(data);
    return this.getById(id);
  }

  /**
   * Atualiza o tutor em um único lugar. É a resposta ao "e se o Carlos mudar de telefone?":
   * todas as reservas, passadas e futuras, passam a enxergar o contato novo.
   */
  async update(id: number, changes: Partial<OwnerData>): Promise<OwnerDetails> {
    if (!(await this.owners.exists(id))) throw new NotFoundError('OWNER', id);
    if (hasChanges(changes)) await this.owners.update(id, changes);
    return this.getById(id);
  }

  async remove(id: number): Promise<void> {
    const petsCount = await this.owners.countPets(id);
    if (petsCount > 0) throw ownerHasPets(petsCount);
    if (!(await this.owners.delete(id))) throw new NotFoundError('OWNER', id);
  }
}
