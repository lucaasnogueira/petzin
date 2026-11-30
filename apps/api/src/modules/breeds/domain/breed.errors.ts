import { BusinessRuleError, ConflictError } from '../../../common/domain/domain.errors';

export const breedAlreadyExists = () =>
  new ConflictError('BREED_ALREADY_EXISTS', 'Já existe uma raça com este nome para a espécie.');

export const breedInUse = (petsCount: number) =>
  new ConflictError(
    'BREED_IN_USE',
    `A raça está em uso por ${petsCount} pet(s) e não pode ser removida.`,
    { petsCount },
  );

export const breedNotRegistered = (breed: string) =>
  new BusinessRuleError(
    'BREED_NOT_REGISTERED',
    `A raça "${breed}" não está cadastrada para a espécie do pet.`,
    { breed },
  );
