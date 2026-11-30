import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { availabilityApi } from '@/api/availability';
import { queryKeys } from '@/api/query-keys';
import { reservationsApi, type ReservationsQuery } from '@/api/reservations';

export function useReservations(query: ReservationsQuery) {
  return useQuery({
    queryKey: queryKeys.reservations.list(query),
    queryFn: () => reservationsApi.list(query),
    placeholderData: keepPreviousData,
  });
}

/** Consulta vagas e preço só quando o período é coerente; outras regras vêm da API. */
export function useAvailability(checkIn: string, checkOut: string) {
  return useQuery({
    queryKey: queryKeys.availability.check(checkIn, checkOut),
    queryFn: ({ signal }) => availabilityApi.check(checkIn, checkOut, signal),
    enabled: checkIn !== '' && checkIn < checkOut,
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
