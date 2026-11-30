import { http } from './http';
import type {
  CalendarDate,
  Page,
  PageQuery,
  Reservation,
  ReservationInput,
  ReservationPhase,
} from './types';

export interface ReservationsQuery extends PageQuery {
  phase?: ReservationPhase;
  ownerId?: number;
  from?: CalendarDate;
  to?: CalendarDate;
  order?: 'asc' | 'desc';
}

export const reservationsApi = {
  list: (query: ReservationsQuery) =>
    http<Page<Reservation>>('/reservations', { query: { ...query } }),
  get: (id: number) => http<Reservation>(`/reservations/${id}`),
  create: (input: ReservationInput) =>
    http<Reservation>('/reservations', { method: 'POST', body: input }),
  cancel: (id: number) => http<Reservation>(`/reservations/${id}/cancel`, { method: 'PATCH' }),
};
