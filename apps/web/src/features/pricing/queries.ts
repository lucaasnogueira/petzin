import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { dailyRatesApi } from '@/api/daily-rates';
import { queryKeys } from '@/api/query-keys';

export function useDailyRates() {
  return useQuery({ queryKey: queryKeys.dailyRates.all, queryFn: dailyRatesApi.list });
}

export function useScheduleDailyRate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: dailyRatesApi.schedule,
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.dailyRates.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.availability.all }),
      ]),
  });
}
