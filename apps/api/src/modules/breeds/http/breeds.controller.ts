import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Query } from '@nestjs/common';
import {
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { ApiPaginatedResponse } from '../../../common/http/api-paginated-response.decorator';
import { ApiProblemResponses } from '../../../common/http/api-problem-responses.decorator';
import { IdParamPipe } from '../../../common/http/validation/id';
import { BreedsService } from '../application/breeds.service';
import {
  BreedListItemResponse,
  BreedsCreatedResponse,
  CreateBreedsDto,
  ListBreedsQueryDto,
  RenameBreedDto,
} from './breed.dto';

@ApiTags('Raças')
@Controller('breeds')
export class BreedsController {
  constructor(private readonly breedsService: BreedsService) {}

  @Get()
  @ApiOperation({ summary: 'Lista raças (filtros por espécie e nome)' })
  @ApiPaginatedResponse(BreedListItemResponse)
  @ApiProblemResponses(400)
  list(@Query() query: ListBreedsQueryDto) {
    return this.breedsService.list(query);
  }

  @Post()
  @ApiOperation({ summary: 'Cadastra uma ou várias raças; as que já existem são ignoradas' })
  @ApiCreatedResponse({ type: BreedsCreatedResponse })
  @ApiProblemResponses(400)
  create(@Body() { species, names }: CreateBreedsDto) {
    return this.breedsService.createMany(species, names);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Renomeia a raça em todos os pets' })
  @ApiOkResponse({ type: BreedListItemResponse })
  @ApiProblemResponses(400, 404, 409)
  rename(@Param('id', IdParamPipe) id: number, @Body() { name }: RenameBreedDto) {
    return this.breedsService.rename(id, name);
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiOperation({ summary: 'Remove uma raça sem pets' })
  @ApiNoContentResponse()
  @ApiProblemResponses(400, 404, 409)
  remove(@Param('id', IdParamPipe) id: number) {
    return this.breedsService.remove(id);
  }
}
