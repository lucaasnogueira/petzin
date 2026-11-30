import { Module } from '@nestjs/common';
import { DailyRatesRepository } from './application/daily-rates.repository';
import { PricingService } from './application/pricing.service';
import { PricingController } from './http/pricing.controller';
import { DrizzleDailyRatesRepository } from './infrastructure/drizzle-daily-rates.repository';

@Module({
  controllers: [PricingController],
  providers: [
    PricingService,
    { provide: DailyRatesRepository, useClass: DrizzleDailyRatesRepository },
  ],
  exports: [PricingService],
})
export class PricingModule {}
