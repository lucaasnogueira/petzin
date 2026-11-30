import { Module } from '@nestjs/common';
import { KennelsModule } from '../kennels/kennels.module';
import { OwnersModule } from '../owners/owners.module';
import { PetsModule } from '../pets/pets.module';
import { PricingModule } from '../pricing/pricing.module';
import { CancelReservationUseCase } from './application/cancel-reservation.use-case';
import { CreateReservationUseCase } from './application/create-reservation.use-case';
import { ReservationsQueryService } from './application/reservations-query.service';
import { ReservationsRepository } from './application/reservations.repository';
import { PetReservationsController } from './http/pet-reservations.controller';
import { ReservationsController } from './http/reservations.controller';
import { DrizzleReservationsRepository } from './infrastructure/drizzle-reservations.repository';

@Module({
  imports: [OwnersModule, PetsModule, KennelsModule, PricingModule],
  controllers: [ReservationsController, PetReservationsController],
  providers: [
    CreateReservationUseCase,
    CancelReservationUseCase,
    ReservationsQueryService,
    { provide: ReservationsRepository, useClass: DrizzleReservationsRepository },
  ],
})
export class ReservationsModule {}
