import { Injectable } from '@nestjs/common';
import { Clock } from '../../../common/domain/clock';
import { BusinessRuleError, NotFoundError } from '../../../common/domain/domain.errors';
import { PetsRepository } from '../../pets/application/pets.repository';
import type { HealthRecord, HealthRecordType } from '../domain/health-record';
import { type HealthRecordData, HealthRecordsRepository } from './health-records.repository';

@Injectable()
export class HealthRecordsService {
  constructor(
    private readonly healthRecords: HealthRecordsRepository,
    private readonly pets: PetsRepository,
    private readonly clock: Clock,
  ) {}

  async listByPet(petId: number, type?: HealthRecordType): Promise<HealthRecord[]> {
    await this.ensurePetExists(petId);
    return this.healthRecords.findByPet(petId, type);
  }

  async create(petId: number, data: HealthRecordData): Promise<HealthRecord> {
    if (data.recordedAt > this.clock.today()) {
      throw new BusinessRuleError(
        'HEALTH_RECORD_IN_FUTURE',
        'O registro de saúde não pode ter data futura.',
      );
    }
    await this.ensurePetExists(petId);
    return this.healthRecords.create(petId, data);
  }

  async remove(petId: number, id: number): Promise<void> {
    await this.ensurePetExists(petId);
    if (!(await this.healthRecords.delete(petId, id))) throw new NotFoundError('HEALTH_RECORD', id);
  }

  private async ensurePetExists(petId: number): Promise<void> {
    if (!(await this.pets.exists(petId))) throw new NotFoundError('PET', petId);
  }
}
