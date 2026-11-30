import type { PetSummary } from '../../pets/domain/pet';

export interface Owner {
  id: number;
  name: string;
  /** Somente dígitos (DDD + número). */
  phone: string;
  email: string | null;
  createdAt: Date;
  updatedAt: Date;
}

/** Contato do tutor exibido junto de pets e reservas. */
export type OwnerContact = Pick<Owner, 'id' | 'name' | 'phone'>;

export interface OwnerWithPetsCount extends Owner {
  petsCount: number;
}

export interface OwnerDetails extends OwnerWithPetsCount {
  pets: PetSummary[];
}
