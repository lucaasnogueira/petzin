import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiCreatedResponse, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApiPaginatedResponse } from '../../../common/http/api-paginated-response.decorator';
import { ApiProblemResponses } from '../../../common/http/api-problem-responses.decorator';
import { IdParamPipe } from '../../../common/http/validation/id';
import { CancelReservationUseCase } from '../application/cancel-reservation.use-case';
import { CreateReservationUseCase } from '../application/create-reservation.use-case';
import { ReservationsQueryService } from '../application/reservations-query.service';
import {
  CreateReservationDto,
  ListReservationsQueryDto,
  ReservationResponse,
} from './reservation.dto';

@ApiTags('Reservas')
@Controller('reservations')
export class ReservationsController {
  constructor(
    private readonly queries: ReservationsQueryService,
    private readonly createReservation: CreateReservationUseCase,
    private readonly cancelReservation: CancelReservationUseCase,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Lista reservas (filtros por fase, tutor, pet e período)' })
  @ApiPaginatedResponse(ReservationResponse)
  @ApiProblemResponses(400, 422)
  list(@Query() query: ListReservationsQueryDto) {
    return this.queries.list(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Detalha uma reserva' })
  @ApiOkResponse({ type: ReservationResponse })
  @ApiProblemResponses(400, 404)
  getById(@Param('id', IdParamPipe) id: number): Promise<ReservationResponse> {
    return this.queries.getById(id);
  }

  @Post()
  @ApiOperation({
    summary: 'Cria uma reserva de canil',
    description:
      'Reserva um canil para 1 ou 2 pets do mesmo tutor (2 apenas se forem cachorros). ' +
      'Se kennelId for omitido, o sistema escolhe o primeiro canil livre. ' +
      'Valor = diárias × diária vigente na entrada (por canil, não por pet).',
  })
  @ApiCreatedResponse({ type: ReservationResponse })
  @ApiProblemResponses(400, 404, 409, 422)
  async create(@Body() dto: CreateReservationDto): Promise<ReservationResponse> {
    return this.queries.getById(await this.createReservation.execute(dto));
  }

  @Patch(':id/cancel')
  @ApiOperation({ summary: 'Cancela uma reserva que ainda não começou e libera o canil' })
  @ApiOkResponse({ type: ReservationResponse })
  @ApiProblemResponses(400, 404, 409)
  async cancel(@Param('id', IdParamPipe) id: number): Promise<ReservationResponse> {
    await this.cancelReservation.execute(id);
    return this.queries.getById(id);
  }
}
