import { BusinessRuleError, ConflictError } from '../../../common/domain/domain.errors';

export const birthDateInFuture = () =>
  new BusinessRuleError('BIRTH_DATE_IN_FUTURE', 'A data de nascimento não pode estar no futuro.');

export const petSharesKennel = (sharedStays: number) =>
  new ConflictError(
    'PET_SHARES_KENNEL',
    `O pet divide o canil com outro em ${sharedStays} reserva(s) em andamento ou futura(s). Só cachorros podem dividir: a espécie só pode mudar depois que elas terminarem ou forem canceladas.`,
    { sharedStays },
  );

export const petHasReservations = (reservationsCount: number) =>
  new ConflictError(
    'PET_HAS_RESERVATIONS',
    `O pet possui ${reservationsCount} reserva(s) no histórico e não pode ser removido.`,
    { reservationsCount },
  );
