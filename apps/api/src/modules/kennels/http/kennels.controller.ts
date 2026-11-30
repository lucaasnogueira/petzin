import { Body, Controller, Get, Param, Patch } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApiProblemResponses } from '../../../common/http/api-problem-responses.decorator';
import { IdParamPipe } from '../../../common/http/validation/id';
import { KennelResponse, UpdateKennelDto } from './kennel.dto';
import { KennelsService } from '../application/kennels.service';

@ApiTags('Canis')
@Controller('kennels')
export class KennelsController {
  constructor(private readonly kennelsService: KennelsService) {}

  @Get()
  @ApiOperation({ summary: 'Lista os canis com a ocupação de hoje' })
  @ApiOkResponse({ type: [KennelResponse] })
  list() {
    return this.kennelsService.list();
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Ativa ou desativa um canil (ex.: manutenção)' })
  @ApiOkResponse({ type: KennelResponse })
  @ApiProblemResponses(400, 404, 409)
  update(@Param('id', IdParamPipe) id: number, @Body() dto: UpdateKennelDto) {
    return this.kennelsService.setActive(id, dto.active);
  }
}
