import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ClockModule } from './common/infrastructure/clock.module';
import { validateEnv } from './config/env';
import { DatabaseModule } from './database/database.module';
import { AvailabilityModule } from './modules/availability/availability.module';
import { BreedsModule } from './modules/breeds/breeds.module';
import { HealthController } from './modules/health/health.controller';
import { HealthRecordsModule } from './modules/health-records/health-records.module';
import { KennelsModule } from './modules/kennels/kennels.module';
import { OwnersModule } from './modules/owners/owners.module';
import { PetsModule } from './modules/pets/pets.module';
import { PricingModule } from './modules/pricing/pricing.module';
import { ReservationsModule } from './modules/reservations/reservations.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, cache: true, validate: validateEnv }),
    DatabaseModule,
    ClockModule,
    OwnersModule,
    BreedsModule,
    PetsModule,
    HealthRecordsModule,
    KennelsModule,
    PricingModule,
    ReservationsModule,
    AvailabilityModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
