import { Module } from '@nestjs/common';
import { BreedsRepository } from './application/breeds.repository';
import { BreedsService } from './application/breeds.service';
import { BreedsController } from './http/breeds.controller';
import { DrizzleBreedsRepository } from './infrastructure/drizzle-breeds.repository';

@Module({
  controllers: [BreedsController],
  providers: [BreedsService, { provide: BreedsRepository, useClass: DrizzleBreedsRepository }],
  exports: [BreedsRepository],
})
export class BreedsModule {}
