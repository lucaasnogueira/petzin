import { BusinessRuleError } from '../../../common/domain/domain.errors';
import type { PetForStay } from '../../pets/domain/pet';
import { validateKennelGroup } from './kennel-sharing';

function expectRuleError(fn: () => unknown, code: string): void {
  try {
    fn();
  } catch (error) {
    expect(error).toBeInstanceOf(BusinessRuleError);
    expect((error as BusinessRuleError).code).toBe(code);
    return;
  }
  throw new Error(`Esperava BusinessRuleError ${code}, mas nada foi lançado`);
}

describe('validateKennelGroup', () => {
  const rex: PetForStay = { id: 1, name: 'Rex', ownerId: 10, species: 'DOG' };
  const bolinha: PetForStay = { id: 2, name: 'Bolinha', ownerId: 10, species: 'DOG' };
  const mia: PetForStay = { id: 3, name: 'Mia', ownerId: 10, species: 'CAT' };
  const thor: PetForStay = { id: 4, name: 'Thor', ownerId: 20, species: 'DOG' };

  it('permite um pet de qualquer espécie sozinho', () => {
    expect(() => validateKennelGroup([mia], 10)).not.toThrow();
  });

  it('permite dois cachorros do mesmo tutor', () => {
    expect(() => validateKennelGroup([rex, bolinha], 10)).not.toThrow();
  });

  it('rejeita pet de outro tutor', () => {
    expectRuleError(() => validateKennelGroup([rex, thor], 10), 'PET_OWNER_MISMATCH');
  });

  it('rejeita pet que não é do tutor informado na reserva', () => {
    expectRuleError(() => validateKennelGroup([thor], 10), 'PET_OWNER_MISMATCH');
  });

  it('rejeita mais de 2 pets no canil', () => {
    const third: PetForStay = { id: 5, name: 'Pipoca', ownerId: 10, species: 'DOG' };
    expectRuleError(
      () => validateKennelGroup([rex, bolinha, third], 10),
      'TOO_MANY_PETS_PER_KENNEL',
    );
  });

  it('rejeita gato dividindo canil com cachorro', () => {
    expectRuleError(() => validateKennelGroup([rex, mia], 10), 'KENNEL_SHARING_DOGS_ONLY');
  });
});
