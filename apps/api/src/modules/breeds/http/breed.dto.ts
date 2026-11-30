import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { PaginationQueryDto } from '../../../common/http/pagination.dto';
import { normalizeText, RequiredText, SearchText } from '../../../common/http/validation/text';
import { SPECIES, type Species } from '../../pets/domain/pet';

const SPECIES_MESSAGE = `$property deve ser um de: ${SPECIES.join(', ')}`;
const MAX_NAME_LENGTH = 80;
const MAX_BATCH = 100;

export class ListBreedsQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ example: 'labra' })
  @SearchText()
  search?: string;

  @ApiPropertyOptional({ enum: SPECIES })
  @IsOptional()
  @IsIn(SPECIES, { message: SPECIES_MESSAGE })
  species?: Species;
}

export class CreateBreedsDto {
  @ApiProperty({ enum: SPECIES, example: 'DOG' })
  @IsIn(SPECIES, { message: SPECIES_MESSAGE })
  species: Species;

  /** Uma ou várias de uma vez; as que já existem são ignoradas. */
  @ApiProperty({ example: ['Pug', 'Akita'], type: [String], maxItems: MAX_BATCH })
  @Transform(({ value }: { value: unknown }) =>
    Array.isArray(value)
      ? value.map((item: unknown) => (typeof item === 'string' ? normalizeText(item) : item))
      : value,
  )
  @IsArray({ message: '$property deve ser uma lista' })
  @ArrayMinSize(1, { message: '$property deve ter ao menos 1 raça' })
  @ArrayMaxSize(MAX_BATCH, { message: '$property deve ter no máximo $constraint1 raças' })
  @IsString({ each: true, message: '$property deve conter apenas textos' })
  @IsNotEmpty({ each: true, message: '$property não pode ter nomes vazios' })
  @MaxLength(MAX_NAME_LENGTH, {
    each: true,
    message: '$property deve ter nomes de no máximo $constraint1 caracteres',
  })
  names: string[];
}

export class RenameBreedDto {
  @ApiProperty({ example: 'Labrador Retriever', maxLength: MAX_NAME_LENGTH })
  @RequiredText(MAX_NAME_LENGTH)
  name: string;
}

export class BreedResponse {
  @ApiProperty() id: number;
  @ApiProperty({ enum: SPECIES }) species: Species;
  @ApiProperty() name: string;
}

export class BreedListItemResponse extends BreedResponse {
  @ApiProperty({ description: 'Quantidade de pets desta raça' }) petsCount: number;
}

export class BreedsCreatedResponse {
  @ApiProperty({ type: [BreedResponse] }) created: BreedResponse[];
  @ApiProperty({ description: 'Quantas já existiam ou vieram repetidas' }) skipped: number;
}
