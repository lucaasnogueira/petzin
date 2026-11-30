import { BusinessRuleError } from '../../../common/domain/domain.errors';
import { joinNames } from '../../../common/domain/join-names';
import type { PetForStay } from '../../pets/domain/pet';

/** "Um dono pode colocar até dois cachorros no mesmo canil". */
const MAX_PETS_PER_KENNEL = 2;

/**
 * Regras de compartilhamento de canil:
 *  - todos os pets precisam ser do tutor da reserva ("mesma família");
 *  - no máximo 2 pets por canil;
 *  - dividir canil só vale para cachorros (o e-mail fala em "dois cachorros").
 */
export function validateKennelGroup(pets: PetForStay[], ownerId: number): void {
  const foreignPets = pets.filter((pet) => pet.ownerId !== ownerId);
  if (foreignPets.length > 0) {
    const verb = foreignPets.length === 1 ? 'não pertence' : 'não pertencem';
    throw new BusinessRuleError(
      'PET_OWNER_MISMATCH',
      `${joinNames(foreignPets)} ${verb} ao tutor da reserva. Só pets da mesma família podem dividir um canil.`,
      { petIds: foreignPets.map((pet) => pet.id) },
    );
  }
  if (pets.length > MAX_PETS_PER_KENNEL) {
    throw new BusinessRuleError(
      'TOO_MANY_PETS_PER_KENNEL',
      `Um canil comporta no máximo ${MAX_PETS_PER_KENNEL} pets. Faça uma reserva por canil.`,
    );
  }
  if (pets.length > 1 && pets.some((pet) => pet.species !== 'DOG')) {
    throw new BusinessRuleError(
      'KENNEL_SHARING_DOGS_ONLY',
      'Apenas cachorros da mesma família podem dividir o canil. Faça reservas separadas para os demais animais.',
    );
  }
}
