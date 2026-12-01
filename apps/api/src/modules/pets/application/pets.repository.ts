import type { PageRequest, PageSlice } from '../../../common/application/pagination';
import type { CalendarDate } from '../../../common/domain/calendar-date';
import type { PetDetails, PetForStay, Species } from '../domain/pet';

export interface PetFilter {
  /** Trecho do nome do pet, da raça ou do nome do tutor. */
  search?: string;
  ownerId?: number;
  species?: Species;
}

export interface PetData {
  ownerId: number;
  name: string;
  species: Species;
  breed?: string | null;
  birthDate?: CalendarDate | null;
  notes?: string | null;
}

/** O tutor não muda: o histórico de reservas do pet pertence ao tutor original. */
export type PetChanges = Partial<Omit<PetData, 'ownerId'>>;

export abstract class PetsRepository {
  abstract findPage(filter: PetFilter & PageRequest): Promise<PageSlice<PetDetails>>;
  abstract findById(id: number): Promise<PetDetails | undefined>;
  abstract findForStay(ids: number[]): Promise<PetForStay[]>;
  abstract exists(id: number): Promise<boolean>;
  abstract countReservations(id: number): Promise<number>;
  /** Reservas confirmadas que ainda não terminaram e em que o pet divide o canil com outro. */
  abstract countUnfinishedSharedStays(id: number, today: CalendarDate): Promise<number>;
  abstract create(data: PetData): Promise<number>;
  abstract update(id: number, changes: PetChanges): Promise<boolean>;
  abstract delete(id: number): Promise<boolean>;
}
