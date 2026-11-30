import { http } from './http';
import type { Kennel } from './types';

export const kennelsApi = {
  list: () => http<Kennel[]>('/kennels'),
  setActive: (id: number, active: boolean) =>
    http<Kennel>(`/kennels/${id}`, { method: 'PATCH', body: { active } }),
};
