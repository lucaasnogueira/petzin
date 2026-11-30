import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { ApiCreatedResponse, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApiProblemResponses } from '../../../common/http/api-problem-responses.decorator';
import { fromCents } from '../../../common/domain/money';
import { CreateDailyRateDto, DailyRateResponse, EffectiveRateQueryDto } from './daily-rate.dto';
import { PricingService } from '../application/pricing.service';

@ApiTags('Preços')
@Controller('daily-rates')
export class PricingController {
  constructor(private readonly pricingService: PricingService) {}

  @Get()
  @ApiOperation({ summary: 'Histórico de valores da diária (mais recente primeiro)' })
  @ApiOkResponse({ type: [DailyRateResponse] })
  list() {
    return this.pricingService.list();
  }

  @Get('effective')
  @ApiOperation({ summary: 'Valor da diária vigente em uma data' })
  @ApiOkResponse({ type: DailyRateResponse })
  @ApiProblemResponses(400, 422)
  effective(@Query() query: EffectiveRateQueryDto) {
    return this.pricingService.getEffectiveRate(query.date);
  }

  @Post()
  @ApiOperation({ summary: 'Agenda um novo valor de diária (não afeta reservas existentes)' })
  @ApiCreatedResponse({ type: DailyRateResponse })
  @ApiProblemResponses(400, 409, 422)
  create(@Body() dto: CreateDailyRateDto) {
    return this.pricingService.schedule({
      amount: fromCents(Math.round(dto.amount * 100)),
      validFrom: dto.validFrom,
    });
  }
}
