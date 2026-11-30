import type { CalendarDate } from '../../../common/domain/calendar-date';
import { ConflictError } from '../../../common/domain/domain.errors';
import type { Money } from '../../../common/domain/money';
import type { StayPeriod } from '../../../common/domain/stay-period';
import type { Kennel } from '../../kennels/domain/kennel';
import type { OwnerContact } from '../../owners/domain/owner';
import type { PetSummary } from '../../pets/domain/pet';

export const RESERVATION_STATUSES = ['CONFIRMED', 'CANCELLED'] as const;
export type ReservationStatus = (typeof RESERVATION_STATUSES)[number];

export const RESERVATION_PHASES = ['CANCELLED', 'UPCOMING', 'IN_PROGRESS', 'FINISHED'] as const;
export type ReservationPhase = (typeof RESERVATION_PHASES)[number];

/** Uma reserva ocupa exatamente um canil durante o período. */
export interface Reservation extends StayPeriod {
  id: number;
  status: ReservationStatus;
}

export interface ReservationDetails extends Reservation {
  nights: number;
  dailyRate: Money;
  totalAmount: Money;
  notes: string | null;
  owner: OwnerContact;
  kennel: Pick<Kennel, 'id' | 'number'>;
  pets: PetSummary[];
  cancelledAt: Date | null;
  createdAt: Date;
}

/** Fase derivada da data atual: não precisa ser gravada nem mantida por um job. */
export function reservationPhase(
  reservation: StayPeriod & { status: ReservationStatus },
  today: CalendarDate,
): ReservationPhase {
  if (reservation.status === 'CANCELLED') return 'CANCELLED';
  if (today < reservation.checkIn) return 'UPCOMING';
  if (today < reservation.checkOut) return 'IN_PROGRESS';
  return 'FINISHED';
}

/** Premissa: só reservas que ainda não começaram podem ser canceladas (antes do dia de entrada). */
export function ensureCancellable(reservation: Reservation, today: CalendarDate): void {
  const phase = reservationPhase(reservation, today);
  if (phase === 'CANCELLED') {
    throw new ConflictError(
      'RESERVATION_ALREADY_CANCELLED',
      `A reserva ${reservation.id} já está cancelada.`,
    );
  }
  if (phase !== 'UPCOMING') {
    throw new ConflictError(
      'RESERVATION_ALREADY_STARTED',
      `A reserva ${reservation.id} já começou ou terminou e não pode mais ser cancelada.`,
      { phase },
    );
  }
}
