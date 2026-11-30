import { Injectable } from '@nestjs/common';
import { and, desc, eq } from 'drizzle-orm';
import { DatabaseContext } from '../../../database/database-context';
import { healthRecords } from '../../../database/schema';
import {
  type HealthRecordData,
  HealthRecordsRepository,
} from '../application/health-records.repository';
import type { HealthRecord, HealthRecordType } from '../domain/health-record';

@Injectable()
export class DrizzleHealthRecordsRepository extends HealthRecordsRepository {
  constructor(private readonly database: DatabaseContext) {
    super();
  }

  findByPet(petId: number, type?: HealthRecordType): Promise<HealthRecord[]> {
    return this.database.current
      .select()
      .from(healthRecords)
      .where(and(eq(healthRecords.petId, petId), type ? eq(healthRecords.type, type) : undefined))
      .orderBy(desc(healthRecords.recordedAt), desc(healthRecords.id));
  }

  async create(petId: number, data: HealthRecordData): Promise<HealthRecord> {
    const [created] = await this.database.current
      .insert(healthRecords)
      .values({ petId, ...data })
      .returning();
    return created;
  }

  async delete(petId: number, id: number): Promise<boolean> {
    const deleted = await this.database.current
      .delete(healthRecords)
      .where(and(eq(healthRecords.id, id), eq(healthRecords.petId, petId)))
      .returning({ id: healthRecords.id });
    return deleted.length > 0;
  }
}
