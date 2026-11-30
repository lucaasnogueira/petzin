import { ConflictError } from '../../../common/domain/domain.errors';

export const emailAlreadyInUse = () =>
  new ConflictError('EMAIL_ALREADY_IN_USE', 'O e-mail já está em uso por outro tutor.');

export const ownerHasPets = (petsCount: number) =>
  new ConflictError(
    'OWNER_HAS_PETS',
    `O tutor possui ${petsCount} pet(s) cadastrado(s). Remova os pets antes.`,
    { petsCount },
  );
