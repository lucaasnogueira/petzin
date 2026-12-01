import type { CalendarDate } from '../../../common/domain/calendar-date';
import type { StayPeriod } from '../../../common/domain/stay-period';
import type { Kennel, KennelOccupancy } from '../domain/kennel';

export abstract class KennelsRepository {
  abstract findAllWithOccupancy(today: CalendarDate): Promise<KennelOccupancy[]>;
  abstract findWithOccupancy(id: number, today: CalendarDate): Promise<KennelOccupancy | undefined>;
  abstract findById(id: number): Promise<Kennel | undefined>;
  /** Canis ativos e livres em todo o período, em ordem de número. */
  abstract findAvailable(period: StayPeriod): Promise<Kennel[]>;
  abstract countActive(): Promise<number>;
  /** Reservas confirmadas do canil que ainda não terminaram. */
  abstract countUnfinishedReservations(id: number, today: CalendarDate): Promise<number>;
  abstract setActive(id: number, active: boolean): Promise<void>;
  /**
   * Trava a agenda dos canis até o fim da transação em andamento. Quem reserva, desativa
   * um canil ou troca a espécie de um pet passa por aqui, então "consultar e depois gravar" não
   * sofre condição de corrida.
   */
  abstract lockSchedule(): Promise<void>;
}
