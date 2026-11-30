import { http } from './http';
import type { HealthRecord, HealthRecordInput } from './types';

export const healthRecordsApi = {
  list: (petId: number) => http<HealthRecord[]>(`/pets/${petId}/health-records`),
  create: (petId: number, input: HealthRecordInput) =>
    http<HealthRecord>(`/pets/${petId}/health-records`, { method: 'POST', body: input }),
  remove: (petId: number, id: number) =>
    http<void>(`/pets/${petId}/health-records/${id}`, { method: 'DELETE' }),
};
