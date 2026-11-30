import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { availabilityApi } from '@/api/availability';
import { queryKeys } from '@/api/query-keys';
import { reservationsApi, type ReservationsQuery } from '@/api/reservations';
import type { CalendarDate } from '@/api/types';

export function useReservations(query: ReservationsQuery) {
  return useQuery({
    queryKey: queryKeys.reservations.list(query),
    queryFn: () => reservationsApi.list(query),
    placeholderData: keepPreviousData,
  });
}

export function useReservation(id: number) {
  return useQuery({
    queryKey: queryKeys.reservations.detail(id),
    queryFn: () => reservationsApi.get(id),
  });
}

/** Aceita apenas strings no formato AAAA-MM-DD (sem validar se o dia existe). */
function isIsoDate(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value);
}

/** Consulta vagas e preço só quando o período é coerente; outras regras vêm da API. */
export function useAvailability(checkIn: string, checkOut: string) {
  return useQuery({
    queryKey: queryKeys.availability.check(checkIn, checkOut),
    queryFn: ({ signal }) => availabilityApi.check(checkIn, checkOut, signal),
    enabled: isIsoDate(checkIn) && isIsoDate(checkOut) && checkIn < checkOut,
  });
}

/** Ocupação dia a dia para o calendário. */
export function useOccupancy(from: CalendarDate, to: CalendarDate) {
  return useQuery({
    queryKey: queryKeys.availability.occupancy(from, to),
    queryFn: () => availabilityApi.occupancy(from, to),
    placeholderData: keepPreviousData,
  });
}

/** Qualquer mudança em reservas afeta listas, disponibilidade, ocupação e canis. */
function useInvalidateReservationData() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.reservations.all }),
      queryClient.invalidateQueries({ queryKey: queryKeys.availability.all }),
      queryClient.invalidateQueries({ queryKey: queryKeys.kennels.all }),
      queryClient.invalidateQueries({ queryKey: queryKeys.pets.all }),
    ]);
}

export function useCreateReservation() {
  const invalidate = useInvalidateReservationData();
  return useMutation({ mutationFn: reservationsApi.create, onSuccess: invalidate });
}

export function useCancelReservation() {
  const invalidate = useInvalidateReservationData();
  return useMutation({ mutationFn: reservationsApi.cancel, onSuccess: invalidate });
}
