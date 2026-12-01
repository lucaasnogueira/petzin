import { Module } from '@nestjs/common';
import { BreedsModule } from '../breeds/breeds.module';
import { KennelsModule } from '../kennels/kennels.module';
import { OwnersModule } from '../owners/owners.module';
import { PetsRepository } from './application/pets.repository';
import { PetsService } from './application/pets.service';
import { PetsController } from './http/pets.controller';
import { DrizzlePetsRepository } from './infrastructure/drizzle-pets.repository';

@Module({
  imports: [OwnersModule, BreedsModule, KennelsModule],
  controllers: [PetsController],
  providers: [PetsService, { provide: PetsRepository, useClass: DrizzlePetsRepository }],
  exports: [PetsRepository],
})
export class PetsModule {}
