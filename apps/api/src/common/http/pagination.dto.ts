import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, Max, Min } from 'class-validator';

const MAX_PAGE = 100_000;
const MAX_PAGE_SIZE = 100;

export class PaginationQueryDto {
  /** Página (começa em 1). */
  @ApiPropertyOptional({ default: 1, minimum: 1, maximum: MAX_PAGE })
  @Type(() => Number)
  @IsInt({ message: '$property deve ser um número inteiro' })
  @Min(1, { message: '$property deve ser no mínimo $constraint1' })
  @Max(MAX_PAGE, { message: '$property deve ser no máximo $constraint1' })
  page: number = 1;

  /** Itens por página (máx. 100). */
  @ApiPropertyOptional({ default: 20, minimum: 1, maximum: MAX_PAGE_SIZE })
  @Type(() => Number)
  @IsInt({ message: '$property deve ser um número inteiro' })
  @Min(1, { message: '$property deve ser no mínimo $constraint1' })
  @Max(MAX_PAGE_SIZE, { message: '$property deve ser no máximo $constraint1' })
  pageSize: number = 20;
}
