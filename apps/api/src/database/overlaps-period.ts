import { and, eq, gt, lt } from 'drizzle-orm';
import type { StayPeriod } from '../common/domain/stay-period';
import { reservations } from './schema';

/** Reserva confirmada cujo intervalo [check_in, check_out) cruza o período informado. */
export function overlapsPeriod(period: StayPeriod) {
  return and(
    eq(reservations.status, 'CONFIRMED'),
    lt(reservations.checkIn, period.checkOut),
    gt(reservations.checkOut, period.checkIn),
  );
}
