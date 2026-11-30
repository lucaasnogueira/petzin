import { Module } from '@nestjs/common';
import { PetsModule } from '../pets/pets.module';
import { HealthRecordsRepository } from './application/health-records.repository';
import { HealthRecordsService } from './application/health-records.service';
import { HealthRecordsController } from './http/health-records.controller';
import { DrizzleHealthRecordsRepository } from './infrastructure/drizzle-health-records.repository';

@Module({
  imports: [PetsModule],
  controllers: [HealthRecordsController],
  providers: [
    HealthRecordsService,
    { provide: HealthRecordsRepository, useClass: DrizzleHealthRecordsRepository },
  ],
})
export class HealthRecordsModule {}
