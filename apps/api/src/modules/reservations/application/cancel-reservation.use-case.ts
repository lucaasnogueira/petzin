import { Injectable } from '@nestjs/common';
import { TransactionRunner } from '../../../common/application/transaction-runner';
import { Clock } from '../../../common/domain/clock';
import { NotFoundError } from '../../../common/domain/domain.errors';
import { ensureCancellable } from '../domain/reservation';
import { ReservationsRepository } from './reservations.repository';

/** Cancela uma reserva que ainda não começou e libera o canil. */
@Injectable()
export class CancelReservationUseCase {
  constructor(
    private readonly reservations: ReservationsRepository,
    private readonly transactions: TransactionRunner,
    private readonly clock: Clock,
  ) {}

  async execute(id: number): Promise<void> {
    await this.transactions.run(async () => {
      const reservation = await this.reservations.findForUpdate(id);
      if (!reservation) throw new NotFoundError('RESERVATION', id);
      ensureCancellable(reservation, this.clock.today());
      await this.reservations.markCancelled(id);
    });
  }
}
