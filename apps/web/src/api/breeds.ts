import { http } from './http';
import type { Breed, BreedsCreated, BreedsInput, Page, PageQuery, Species } from './types';

export interface BreedsQuery extends PageQuery {
  search?: string;
  species?: Species;
}

export const breedsApi = {
  list: (query: BreedsQuery) => http<Page<Breed>>('/breeds', { query: { ...query } }),
  createMany: (input: BreedsInput) =>
    http<BreedsCreated>('/breeds', { method: 'POST', body: input }),
  rename: (id: number, name: string) =>
    http<Breed>(`/breeds/${id}`, { method: 'PATCH', body: { name } }),
  remove: (id: number) => http<void>(`/breeds/${id}`, { method: 'DELETE' }),
};
