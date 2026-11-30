import { Module } from '@nestjs/common';
import { KennelsModule } from '../kennels/kennels.module';
import { PricingModule } from '../pricing/pricing.module';
import { AvailabilityService } from './application/availability.service';
import { OccupancyRepository } from './application/occupancy.repository';
import { AvailabilityController } from './http/availability.controller';
import { DrizzleOccupancyRepository } from './infrastructure/drizzle-occupancy.repository';

@Module({
  imports: [KennelsModule, PricingModule],
  controllers: [AvailabilityController],
  providers: [
    AvailabilityService,
    { provide: OccupancyRepository, useClass: DrizzleOccupancyRepository },
  ],
})
export class AvailabilityModule {}
