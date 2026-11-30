import { http } from './http';
import type { Owner, OwnerDetail, OwnerInput, Page, PageQuery } from './types';

export interface OwnersQuery extends PageQuery {
  search?: string;
}

export const ownersApi = {
  list: (query: OwnersQuery) => http<Page<Owner>>('/owners', { query: { ...query } }),
  get: (id: number) => http<OwnerDetail>(`/owners/${id}`),
  create: (input: OwnerInput) => http<OwnerDetail>('/owners', { method: 'POST', body: input }),
  update: (id: number, input: OwnerInput) =>
    http<OwnerDetail>(`/owners/${id}`, { method: 'PATCH', body: input }),
  remove: (id: number) => http<void>(`/owners/${id}`, { method: 'DELETE' }),
};
