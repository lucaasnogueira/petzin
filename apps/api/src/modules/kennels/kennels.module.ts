import { Module } from '@nestjs/common';
import { KennelsRepository } from './application/kennels.repository';
import { KennelsService } from './application/kennels.service';
import { KennelsController } from './http/kennels.controller';
import { DrizzleKennelsRepository } from './infrastructure/drizzle-kennels.repository';

@Module({
  controllers: [KennelsController],
  providers: [KennelsService, { provide: KennelsRepository, useClass: DrizzleKennelsRepository }],
  exports: [KennelsRepository],
})
export class KennelsModule {}
