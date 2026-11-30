import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApiPaginatedResponse } from '../../../common/http/api-paginated-response.decorator';
import { ApiProblemResponses } from '../../../common/http/api-problem-responses.decorator';
import { PaginationQueryDto } from '../../../common/http/pagination.dto';
import { IdParamPipe } from '../../../common/http/validation/id';
import { ReservationsQueryService } from '../application/reservations-query.service';
import { ReservationResponse } from './reservation.dto';

@ApiTags('Pets')
@Controller('pets/:petId/reservations')
export class PetReservationsController {
  constructor(private readonly queries: ReservationsQueryService) {}

  @Get()
  @ApiOperation({ summary: 'Histórico de hospedagens de um pet' })
  @ApiPaginatedResponse(ReservationResponse)
  @ApiProblemResponses(400, 404)
  list(@Param('petId', IdParamPipe) petId: number, @Query() page: PaginationQueryDto) {
    return this.queries.listByPet(petId, page);
  }
}
