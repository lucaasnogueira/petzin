import { Injectable } from '@nestjs/common';
import { hasChanges } from '../../../common/application/has-changes';
import { type Page, type PageRequest, toPage } from '../../../common/application/pagination';
import type { CalendarDate } from '../../../common/domain/calendar-date';
import { TransactionRunner } from '../../../common/application/transaction-runner';
import { Clock } from '../../../common/domain/clock';
import { NotFoundError } from '../../../common/domain/domain.errors';
import { BreedsRepository } from '../../breeds/application/breeds.repository';
import { breedNotRegistered } from '../../breeds/domain/breed.errors';
import { KennelsRepository } from '../../kennels/application/kennels.repository';
import { OwnersRepository } from '../../owners/application/owners.repository';
import { canShareKennel, type PetDetails, type Species } from '../domain/pet';
import { birthDateInFuture, petHasReservations, petSharesKennel } from '../domain/pet.errors';
import { type PetChanges, type PetData, type PetFilter, PetsRepository } from './pets.repository';

@Injectable()
export class PetsService {
  constructor(
    private readonly pets: PetsRepository,
    private readonly owners: OwnersRepository,
    private readonly breeds: BreedsRepository,
    private readonly kennels: KennelsRepository,
    private readonly transactions: TransactionRunner,
    private readonly clock: Clock,
  ) {}

  async list(query: PetFilter & PageRequest): Promise<Page<PetDetails>> {
    return toPage(await this.pets.findPage(query), query);
  }

  async getById(id: number): Promise<PetDetails> {
    const pet = await this.pets.findById(id);
    if (!pet) throw new NotFoundError('PET', id);
    return pet;
  }

  async create(data: PetData): Promise<PetDetails> {
    this.ensureNotInFuture(data.birthDate);
    if (!(await this.owners.exists(data.ownerId))) throw new NotFoundError('OWNER', data.ownerId);
    const breed = await this.resolveBreed(data.species, data.breed);
    return this.getById(await this.pets.create({ ...data, breed }));
  }

  async update(id: number, changes: PetChanges): Promise<PetDetails> {
    this.ensureNotInFuture(changes.birthDate);

    return this.transactions.run(async () => {
      // A espécie decide quem divide canil: ninguém reserva enquanto ela muda.
      if (changes.species) await this.kennels.lockSchedule();

      const pet = await this.getById(id);
      if (!hasChanges(changes)) return pet;

      // Mudar só a espécie também revalida a raça que o pet já tem.
      const species = changes.species ?? pet.species;
      const breed = changes.breed === undefined ? pet.breed : changes.breed;
      await this.ensureSharedStaysAllow(pet, species);
      await this.pets.update(id, { ...changes, breed: await this.resolveBreed(species, breed) });
      return this.getById(id);
    });
  }

  /** Pets com histórico de hospedagem não são apagados: o histórico é o valor do sistema. */
  async remove(id: number): Promise<void> {
    const reservationsCount = await this.pets.countReservations(id);
    if (reservationsCount > 0) throw petHasReservations(reservationsCount);
    if (!(await this.pets.delete(id))) throw new NotFoundError('PET', id);
  }

  /** Troca o texto informado pela grafia cadastrada ("labrador" → "Labrador"). */
  private async resolveBreed(species: Species, breed?: string | null): Promise<string | null> {
    if (!breed) return null;
    const registered = await this.breeds.findByName(species, breed);
    if (!registered) throw breedNotRegistered(breed);
    return registered.name;
  }

  /** Quem já divide um canil não pode virar uma espécie que não divide. */
  private async ensureSharedStaysAllow(pet: PetDetails, species: Species): Promise<void> {
    if (species === pet.species || canShareKennel(species)) return;
    const sharedStays = await this.pets.countUnfinishedSharedStays(pet.id, this.clock.today());
    if (sharedStays > 0) throw petSharesKennel(sharedStays);
  }

  private ensureNotInFuture(birthDate?: CalendarDate | null): void {
    if (birthDate && birthDate > this.clock.today()) throw birthDateInFuture();
  }
}
