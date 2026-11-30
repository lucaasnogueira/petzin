import { Injectable } from '@nestjs/common';
import { TransactionRunner } from '../../../common/application/transaction-runner';
import { Clock } from '../../../common/domain/clock';
import { NotFoundError } from '../../../common/domain/domain.errors';
import type { Kennel, KennelOccupancy } from '../domain/kennel';
import { kennelHasUpcomingReservations } from '../domain/kennel.errors';
import { KennelsRepository } from './kennels.repository';

@Injectable()
export class KennelsService {
  constructor(
    private readonly kennels: KennelsRepository,
    private readonly transactions: TransactionRunner,
    private readonly clock: Clock,
  ) {}

  list(): Promise<KennelOccupancy[]> {
    return this.kennels.findAllWithOccupancy(this.clock.today());
  }

  setActive(id: number, active: boolean): Promise<KennelOccupancy> {
    return this.transactions.run(async () => {
      await this.kennels.lockSchedule();
      const kennel = await this.kennels.findWithOccupancy(id, this.clock.today());
      if (!kennel) throw new NotFoundError('KENNEL', id);

      if (!active) await this.ensureHasNoUnfinishedReservations(kennel);
      await this.kennels.setActive(id, active);
      return { ...kennel, active };
    });
  }

  private async ensureHasNoUnfinishedReservations(kennel: Kennel): Promise<void> {
    const unfinished = await this.kennels.countUnfinishedReservations(
      kennel.id,
      this.clock.today(),
    );
    if (unfinished > 0) throw kennelHasUpcomingReservations(kennel, unfinished);
  }
}
