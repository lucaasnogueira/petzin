import { ApiProperty, ApiPropertyOptional, OmitType, PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsIn, IsOptional } from 'class-validator';
import { PaginationQueryDto } from '../../../common/http/pagination.dto';
import { IsId } from '../../../common/http/validation/id';
import { IsCalendarDate } from '../../../common/http/validation/is-calendar-date.decorator';
import {
  NullableText,
  RequiredText,
  SearchText,
  TransformString,
} from '../../../common/http/validation/text';
import { OwnerContactResponse } from '../../owners/http/owner-contact.response';
import { SPECIES, type Species } from '../domain/pet';
import { PetSummaryResponse } from './pet-summary.response';

const SPECIES_MESSAGE = `$property deve ser um de: ${SPECIES.join(', ')}`;

export class CreatePetDto {
  @ApiProperty({ example: 1 })
  @IsId()
  ownerId: number;

  @ApiProperty({ example: 'Rex', maxLength: 80 })
  @RequiredText(80)
  name: string;

  @ApiProperty({ enum: SPECIES, example: 'DOG' })
  @IsIn(SPECIES, { message: SPECIES_MESSAGE })
  species: Species;

  @ApiPropertyOptional({ example: 'Labrador', nullable: true, maxLength: 80 })
  @NullableText(80)
  breed?: string | null;

  @ApiPropertyOptional({ example: '2019-03-12', nullable: true, format: 'date' })
  @TransformString((value) => value || null)
  @IsOptional()
  @IsCalendarDate()
  birthDate?: string | null;

  @ApiPropertyOptional({ example: 'Medroso com trovões', nullable: true, maxLength: 500 })
  @NullableText(500, { multiline: true })
  notes?: string | null;
}

/**
 * Campos ausentes não mudam; `null` só é aceito nos campos que podem ficar vazios.
 * O tutor não muda pela edição: o histórico de reservas pertence ao tutor original.
 */
export class UpdatePetDto extends PartialType(OmitType(CreatePetDto, ['ownerId'] as const), {
  skipNullProperties: false,
}) {}

export class ListPetsQueryDto extends PaginationQueryDto {
  /** Busca por nome do pet, raça ou nome do tutor. */
  @ApiPropertyOptional({ example: 'rex' })
  @SearchText()
  search?: string;

  @ApiPropertyOptional({ example: 1 })
  @Type(() => Number)
  @IsOptional()
  @IsId()
  ownerId?: number;

  @ApiPropertyOptional({ enum: SPECIES })
  @IsOptional()
  @IsIn(SPECIES, { message: SPECIES_MESSAGE })
  species?: Species;
}

export class PetResponse extends PetSummaryResponse {
  @ApiProperty({ type: String, nullable: true, format: 'date' }) birthDate: string | null;
  @ApiProperty({ type: String, nullable: true }) notes: string | null;
  @ApiProperty({ type: OwnerContactResponse }) owner: OwnerContactResponse;
  @ApiProperty() createdAt: Date;
  @ApiProperty() updatedAt: Date;
}
