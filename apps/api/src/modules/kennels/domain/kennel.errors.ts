import { BusinessRuleError, ConflictError } from '../../../common/domain/domain.errors';
import type { StayPeriod } from '../../../common/domain/stay-period';
import type { Kennel } from './kennel';

export const kennelHasUpcomingReservations = (kennel: Kennel, upcomingReservations: number) =>
  new ConflictError(
    'KENNEL_HAS_UPCOMING_RESERVATIONS',
    `O canil ${kennel.number} tem ${upcomingReservations} reserva(s) em andamento ou futura(s) e só pode ser desativado depois que elas terminarem ou forem canceladas.`,
    { upcomingReservations },
  );

export const kennelInactive = (kennel: Kennel) =>
  new BusinessRuleError('KENNEL_INACTIVE', `O canil ${kennel.number} está desativado.`);

export const kennelUnavailable = (kennel: Kennel) =>
  new ConflictError(
    'KENNEL_UNAVAILABLE',
    `O canil ${kennel.number} já está reservado em parte do período. Escolha outro ou deixe o sistema escolher.`,
    { kennelId: kennel.id },
  );

export const hotelFull = ({ checkIn, checkOut }: StayPeriod) =>
  new ConflictError(
    'HOTEL_FULL',
    `O hotel está lotado: não há canis livres em todo o período de ${checkIn} a ${checkOut}.`,
    { checkIn, checkOut },
  );
