import type { CalendarDate } from '../../../common/domain/calendar-date';
import type { OwnerContact } from '../../owners/domain/owner';

export const SPECIES = ['DOG', 'CAT', 'OTHER'] as const;
export type Species = (typeof SPECIES)[number];

/** Dividir canil só vale para cachorros (o e-mail fala em "dois cachorros"). */
export const canShareKennel = (species: Species): boolean => species === 'DOG';

export interface PetSummary {
  id: number;
  name: string;
  species: Species;
  breed: string | null;
}

/** O que as regras de hospedagem precisam saber sobre o pet. */
export type PetForStay = Pick<PetSummary, 'id' | 'name' | 'species'> & { ownerId: number };

export interface PetDetails extends PetSummary {
  birthDate: CalendarDate | null;
  notes: string | null;
  owner: OwnerContact;
  createdAt: Date;
  updatedAt: Date;
}
