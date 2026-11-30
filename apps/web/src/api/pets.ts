import { http } from './http';
import type { Page, PageQuery, Pet, PetChanges, PetInput, Reservation, Species } from './types';

export interface PetsQuery extends PageQuery {
  search?: string;
  ownerId?: number;
  species?: Species;
}

export const petsApi = {
  list: (query: PetsQuery) => http<Page<Pet>>('/pets', { query: { ...query } }),
  get: (id: number) => http<Pet>(`/pets/${id}`),
  create: (input: PetInput) => http<Pet>('/pets', { method: 'POST', body: input }),
  update: (id: number, changes: PetChanges) =>
    http<Pet>(`/pets/${id}`, { method: 'PATCH', body: changes }),
  remove: (id: number) => http<void>(`/pets/${id}`, { method: 'DELETE' }),
  reservations: (id: number, query: PageQuery) =>
    http<Page<Reservation>>(`/pets/${id}/reservations`, { query: { ...query } }),
};
