import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { kennelsApi } from '@/api/kennels';
import { queryKeys } from '@/api/query-keys';
import type { Kennel } from '@/api/types';

export function useKennels() {
  return useQuery({ queryKey: queryKeys.kennels.all, queryFn: kennelsApi.list });
}

export function useToggleKennel() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, active }: Kennel) => kennelsApi.setActive(id, !active),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.kennels.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.availability.all }),
      ]),
  });
}
