import { useQuery } from '@tanstack/react-query';
import { availabilityApi } from '@/api/availability';
import { queryKeys } from '@/api/query-keys';
import { reservationsApi, type ReservationsQuery } from '@/api/reservations';
import { addDays } from '@/lib/dates';
import { summarizeStays } from './today-stays';

export const OCCUPANCY_DAYS = 14;

export function useUpcomingOccupancy(today: string) {
  const until = addDays(today, OCCUPANCY_DAYS);
  return useQuery({
    queryKey: queryKeys.availability.occupancy(today, until),
    queryFn: () => availabilityApi.occupancy(today, until),
  });
}

/** Hospedagens que tocam o dia de hoje: entram, saem ou estão em andamento. */
export function useTodayStays(today: string) {
  // O filtro é [from, to) e ignora quem sai em `from`: começar ontem inclui as saídas de hoje.
  const query: ReservationsQuery = {
    from: addDays(today, -1),
    to: addDays(today, 1),
    pageSize: 100,
    order: 'asc',
  };
  return useQuery({
    queryKey: queryKeys.reservations.list(query),
    queryFn: () => reservationsApi.list(query),
    select: (page) => summarizeStays(page.data, today),
  });
}
