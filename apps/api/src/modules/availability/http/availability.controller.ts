import { Controller, Get, Query } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApiProblemResponses } from '../../../common/http/api-problem-responses.decorator';
import { AvailabilityService } from '../application/availability.service';
import {
  AvailabilityQueryDto,
  AvailabilityResponse,
  OccupancyQueryDto,
  OccupancyResponse,
} from './availability.dto';

@ApiTags('Disponibilidade')
@Controller('availability')
export class AvailabilityController {
  constructor(private readonly availabilityService: AvailabilityService) {}

  @Get()
  @ApiOperation({ summary: 'Verifica canis livres e o valor estimado para um período' })
  @ApiOkResponse({ type: AvailabilityResponse })
  @ApiProblemResponses(400, 422)
  check(@Query() query: AvailabilityQueryDto) {
    return this.availabilityService.check(query);
  }

  @Get('occupancy')
  @ApiOperation({ summary: 'Ocupação dia a dia em um intervalo [from, to)' })
  @ApiOkResponse({ type: OccupancyResponse })
  @ApiProblemResponses(400, 422)
  occupancy(@Query() query: OccupancyQueryDto) {
    return this.availabilityService.occupancy(query.from, query.to);
  }
}
