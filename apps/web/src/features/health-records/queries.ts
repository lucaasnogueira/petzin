import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { healthRecordsApi } from '@/api/health-records';
import { queryKeys } from '@/api/query-keys';
import type { HealthRecordInput } from '@/api/types';

export function useHealthRecords(petId: number) {
  return useQuery({
    queryKey: queryKeys.pets.healthRecords(petId),
    queryFn: () => healthRecordsApi.list(petId),
  });
}

export function useCreateHealthRecord(petId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: HealthRecordInput) => healthRecordsApi.create(petId, input),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.pets.healthRecords(petId) }),
  });
}

export function useDeleteHealthRecord(petId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => healthRecordsApi.remove(petId, id),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.pets.healthRecords(petId) }),
  });
}
