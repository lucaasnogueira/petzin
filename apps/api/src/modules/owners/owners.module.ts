import { Module } from '@nestjs/common';
import { OwnersRepository } from './application/owners.repository';
import { OwnersService } from './application/owners.service';
import { OwnersController } from './http/owners.controller';
import { DrizzleOwnersRepository } from './infrastructure/drizzle-owners.repository';

@Module({
  controllers: [OwnersController],
  providers: [OwnersService, { provide: OwnersRepository, useClass: DrizzleOwnersRepository }],
  exports: [OwnersRepository],
})
export class OwnersModule {}
