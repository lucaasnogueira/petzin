import { BusinessRuleError, ConflictError } from '../../../common/domain/domain.errors';

export const birthDateInFuture = () =>
  new BusinessRuleError('BIRTH_DATE_IN_FUTURE', 'A data de nascimento não pode estar no futuro.');

export const petHasReservations = (reservationsCount: number) =>
  new ConflictError(
    'PET_HAS_RESERVATIONS',
    `O pet possui ${reservationsCount} reserva(s) no histórico e não pode ser removido.`,
    { reservationsCount },
  );
