import { Injectable } from '@nestjs/common';
import { TransactionRunner } from '../../../common/application/transaction-runner';
import { Clock } from '../../../common/domain/clock';
import { NotFoundError } from '../../../common/domain/domain.errors';
import { type StayPeriod, validateStayPeriod } from '../../../common/domain/stay-period';
import { KennelsRepository } from '../../kennels/application/kennels.repository';
import type { Kennel } from '../../kennels/domain/kennel';
import { hotelFull, kennelInactive, kennelUnavailable } from '../../kennels/domain/kennel.errors';
import { OwnersRepository } from '../../owners/application/owners.repository';
import { PetsRepository } from '../../pets/application/pets.repository';
import { PricingService } from '../../pricing/application/pricing.service';
import { calculateTotal } from '../../pricing/domain/daily-rate';
import { validateKennelGroup } from '../domain/kennel-sharing';
import { petAlreadyBooked } from '../domain/pet-conflict';
import { ReservationsRepository } from './reservations.repository';

export interface CreateReservationCommand extends StayPeriod {
  ownerId: number;
  petIds: number[];
  /** Se omitido, o sistema escolhe o primeiro canil livre. */
  kennelId?: number | null;
  notes?: string | null;
}

/** Reserva um canil para 1 ou 2 pets do mesmo tutor e devolve o id da reserva. */
@Injectable()
export class CreateReservationUseCase {
  constructor(
    private readonly reservations: ReservationsRepository,
    private readonly owners: OwnersRepository,
    private readonly pets: PetsRepository,
    private readonly kennels: KennelsRepository,
    private readonly pricing: PricingService,
    private readonly transactions: TransactionRunner,
    private readonly clock: Clock,
  ) {}

  async execute(command: CreateReservationCommand): Promise<number> {
    const { ownerId, petIds, checkIn, checkOut } = command;
    const period: StayPeriod = { checkIn, checkOut };
    const nights = validateStayPeriod(period, this.clock.today());

    return this.transactions.run(async () => {
      // Daqui em diante ninguém mais mexe na agenda: o que for lido continua valendo ao gravar.
      await this.kennels.lockSchedule();

      await this.ensureOwnerExists(ownerId);
      await this.ensurePetsCanShareKennel(petIds, ownerId);
      await this.ensurePetsAreFree(petIds, period);

      const kennel = command.kennelId
        ? await this.requireKennel(command.kennelId, period)
        : await this.firstAvailableKennel(period);
      const { amount: dailyRate } = await this.pricing.getEffectiveRate(checkIn);

      return this.reservations.create({
        ...period,
        ownerId,
        petIds,
        kennelId: kennel.id,
        nights,
        dailyRate,
        totalAmount: calculateTotal(nights, dailyRate),
        notes: command.notes ?? null,
      });
    });
  }

  private async ensureOwnerExists(ownerId: number): Promise<void> {
    if (!(await this.owners.exists(ownerId))) throw new NotFoundError('OWNER', ownerId);
  }

  private async ensurePetsCanShareKennel(petIds: number[], ownerId: number): Promise<void> {
    const pets = await this.pets.findForStay(petIds);
    const missingIds = petIds.filter((id) => !pets.some((pet) => pet.id === id));
    if (missingIds.length > 0) throw new NotFoundError('PET', ...missingIds);
    validateKennelGroup(pets, ownerId);
  }

  private async ensurePetsAreFree(petIds: number[], period: StayPeriod): Promise<void> {
    const conflicts = await this.reservations.findPetConflicts(petIds, period);
    if (conflicts.length > 0) throw petAlreadyBooked(conflicts);
  }

  private async requireKennel(id: number, period: StayPeriod): Promise<Kennel> {
    const kennel = await this.kennels.findById(id);
    if (!kennel) throw new NotFoundError('KENNEL', id);
    if (!kennel.active) throw kennelInactive(kennel);

    const available = await this.kennels.findAvailable(period);
    if (!available.some((candidate) => candidate.id === id)) throw kennelUnavailable(kennel);
    return kennel;
  }

  private async firstAvailableKennel(period: StayPeriod): Promise<Kennel> {
    const [kennel] = await this.kennels.findAvailable(period);
    if (!kennel) throw hotelFull(period);
    return kennel;
  }
}
