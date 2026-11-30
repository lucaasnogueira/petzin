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
import {
  CreateOwnerDto,
  ListOwnersQueryDto,
  OwnerDetailResponse,
  OwnerResponse,
  UpdateOwnerDto,
} from './owner.dto';
import { OwnersService } from '../application/owners.service';

@ApiTags('Tutores')
@Controller('owners')
export class OwnersController {
  constructor(private readonly ownersService: OwnersService) {}

  @Get()
  @ApiOperation({ summary: 'Lista tutores (paginado, com busca por nome, telefone ou e-mail)' })
  @ApiPaginatedResponse(OwnerResponse)
  @ApiProblemResponses(400)
  list(@Query() query: ListOwnersQueryDto) {
    return this.ownersService.list(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Detalha um tutor e seus pets' })
  @ApiOkResponse({ type: OwnerDetailResponse })
  @ApiProblemResponses(400, 404)
  getById(@Param('id', IdParamPipe) id: number) {
    return this.ownersService.getById(id);
  }

  @Post()
  @ApiOperation({ summary: 'Cadastra um tutor' })
  @ApiCreatedResponse({ type: OwnerDetailResponse })
  @ApiProblemResponses(400, 409)
  create(@Body() dto: CreateOwnerDto) {
    return this.ownersService.create(dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Atualiza dados do tutor (ex.: telefone) em um único lugar' })
  @ApiOkResponse({ type: OwnerDetailResponse })
  @ApiProblemResponses(400, 404, 409)
  update(@Param('id', IdParamPipe) id: number, @Body() dto: UpdateOwnerDto) {
    return this.ownersService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiOperation({ summary: 'Remove um tutor sem pets cadastrados' })
  @ApiNoContentResponse()
  @ApiProblemResponses(400, 404, 409)
  remove(@Param('id', IdParamPipe) id: number) {
    return this.ownersService.remove(id);
  }
}
