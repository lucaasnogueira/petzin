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
import { CreatePetDto, ListPetsQueryDto, PetResponse, UpdatePetDto } from './pet.dto';
import { PetsService } from '../application/pets.service';

@ApiTags('Pets')
@Controller('pets')
export class PetsController {
  constructor(private readonly petsService: PetsService) {}

  @Get()
  @ApiOperation({ summary: 'Lista pets (filtros por tutor, espécie e busca textual)' })
  @ApiPaginatedResponse(PetResponse)
  @ApiProblemResponses(400)
  list(@Query() query: ListPetsQueryDto) {
    return this.petsService.list(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Detalha um pet' })
  @ApiOkResponse({ type: PetResponse })
  @ApiProblemResponses(400, 404)
  getById(@Param('id', IdParamPipe) id: number) {
    return this.petsService.getById(id);
  }

  @Post()
  @ApiOperation({ summary: 'Cadastra um pet para um tutor' })
  @ApiCreatedResponse({ type: PetResponse })
  @ApiProblemResponses(400, 404, 422)
  create(@Body() dto: CreatePetDto) {
    return this.petsService.create(dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Atualiza dados do pet' })
  @ApiOkResponse({ type: PetResponse })
  @ApiProblemResponses(400, 404, 409, 422)
  update(@Param('id', IdParamPipe) id: number, @Body() dto: UpdatePetDto) {
    return this.petsService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiOperation({ summary: 'Remove um pet sem histórico de reservas' })
  @ApiNoContentResponse()
  @ApiProblemResponses(400, 404, 409)
  remove(@Param('id', IdParamPipe) id: number) {
    return this.petsService.remove(id);
  }
}
