import type { PageRequest, PageSlice } from '../../../common/application/pagination';
import type { CalendarDate } from '../../../common/domain/calendar-date';
import type { Money } from '../../../common/domain/money';
import type { StayPeriod } from '../../../common/domain/stay-period';
import type { PetConflict } from '../domain/pet-conflict';
import type { Reservation, ReservationDetails, ReservationPhase } from '../domain/reservation';

export interface ReservationFilter {
  phase?: ReservationPhase;
  ownerId?: number;
  petId?: number;
  /** Reservas cujo período cruza [from, to). */
  from?: CalendarDate;
  to?: CalendarDate;
  /** Ordem por data de entrada. */
  order: 'asc' | 'desc';
}

export interface NewReservation extends StayPeriod {
  ownerId: number;
  kennelId: number;
  petIds: number[];
  nights: number;
  dailyRate: Money;
  totalAmount: Money;
  notes: string | null;
}

export abstract class ReservationsRepository {
  abstract findPage(
    filter: ReservationFilter & PageRequest,
    today: CalendarDate,
  ): Promise<PageSlice<ReservationDetails>>;
  abstract findById(id: number): Promise<ReservationDetails | undefined>;
  /** Busca e trava a reserva até o fim da transação em andamento. */
  abstract findForUpdate(id: number): Promise<Reservation | undefined>;
  abstract findPetConflicts(petIds: number[], period: StayPeriod): Promise<PetConflict[]>;
  abstract create(reservation: NewReservation): Promise<number>;
  abstract markCancelled(id: number): Promise<void>;
}
