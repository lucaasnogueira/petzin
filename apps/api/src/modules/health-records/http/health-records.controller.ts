import { Body, Controller, Delete, Get, HttpCode, Param, Post, Query } from '@nestjs/common';
import {
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { ApiProblemResponses } from '../../../common/http/api-problem-responses.decorator';
import { IdParamPipe } from '../../../common/http/validation/id';
import {
  CreateHealthRecordDto,
  HealthRecordResponse,
  ListHealthRecordsQueryDto,
} from './health-record.dto';
import { HealthRecordsService } from '../application/health-records.service';

@ApiTags('Histórico de saúde')
@Controller('pets/:petId/health-records')
export class HealthRecordsController {
  constructor(private readonly healthRecordsService: HealthRecordsService) {}

  @Get()
  @ApiOperation({ summary: 'Histórico de saúde de um pet, do mais recente ao mais antigo' })
  @ApiOkResponse({ type: [HealthRecordResponse] })
  @ApiProblemResponses(400, 404)
  list(@Param('petId', IdParamPipe) petId: number, @Query() query: ListHealthRecordsQueryDto) {
    return this.healthRecordsService.listByPet(petId, query.type);
  }

  @Post()
  @ApiOperation({ summary: 'Adiciona um registro ao histórico de saúde do pet' })
  @ApiCreatedResponse({ type: HealthRecordResponse })
  @ApiProblemResponses(400, 404, 422)
  create(@Param('petId', IdParamPipe) petId: number, @Body() dto: CreateHealthRecordDto) {
    return this.healthRecordsService.create(petId, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiOperation({ summary: 'Remove um registro de saúde' })
  @ApiNoContentResponse()
  @ApiProblemResponses(400, 404)
  remove(@Param('petId', IdParamPipe) petId: number, @Param('id', IdParamPipe) id: number) {
    return this.healthRecordsService.remove(petId, id);
  }
}
