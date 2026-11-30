import type { PageRequest, PageSlice } from '../../../common/application/pagination';
import type { Owner, OwnerDetails, OwnerWithPetsCount } from '../domain/owner';

export interface OwnerFilter {
  /** Trecho do nome, do telefone ou do e-mail. */
  search?: string;
}

export interface OwnerData {
  name: string;
  phone: string;
  email?: string | null;
}

export abstract class OwnersRepository {
  abstract findPage(filter: OwnerFilter & PageRequest): Promise<PageSlice<OwnerWithPetsCount>>;
  abstract findById(id: number): Promise<OwnerDetails | undefined>;
  abstract exists(id: number): Promise<boolean>;
  abstract countPets(id: number): Promise<number>;
  /** Lança EMAIL_ALREADY_IN_USE se o e-mail for de outro tutor. */
  abstract create(data: OwnerData): Promise<Owner>;
  /** Lança EMAIL_ALREADY_IN_USE se o e-mail for de outro tutor. */
  abstract update(id: number, changes: Partial<OwnerData>): Promise<boolean>;
  abstract delete(id: number): Promise<boolean>;
}
