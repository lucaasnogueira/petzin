import type { HealthRecord, HealthRecordType } from '../domain/health-record';

export type HealthRecordData = Pick<HealthRecord, 'type' | 'description' | 'recordedAt'>;

export abstract class HealthRecordsRepository {
  abstract findByPet(petId: number, type?: HealthRecordType): Promise<HealthRecord[]>;
  abstract create(petId: number, data: HealthRecordData): Promise<HealthRecord>;
  abstract delete(petId: number, id: number): Promise<boolean>;
}
