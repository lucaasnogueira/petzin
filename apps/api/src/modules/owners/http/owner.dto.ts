import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsEmail, IsOptional, Matches } from 'class-validator';
import { PaginationQueryDto } from '../../../common/http/pagination.dto';
import {
  NullableText,
  RequiredText,
  SearchText,
  TransformString,
} from '../../../common/http/validation/text';
import { PetSummaryResponse } from '../../pets/http/pet-summary.response';

export class CreateOwnerDto {
  @ApiProperty({ example: 'Carlos Almeida', maxLength: 120 })
  @RequiredText(120)
  name: string;

  /** Aceita máscara; é salvo somente com dígitos (DDD + número, opcionalmente com 55). */
  @ApiProperty({ example: '(11) 99999-9999' })
  @TransformString((value) => value.replace(/\D/g, ''))
  @Matches(/^\d{10,13}$/, { message: '$property deve ter de 10 a 13 dígitos (DDD + número)' })
  phone: string;

  @ApiPropertyOptional({ example: 'carlos@email.com', nullable: true, maxLength: 160 })
  @TransformString((value) => value.toLowerCase())
  @NullableText(160)
  @IsOptional()
  @IsEmail({}, { message: '$property deve ser um e-mail válido' })
  email?: string | null;
}

/** Campos ausentes não mudam; `null` só é aceito nos campos que podem ficar vazios. */
export class UpdateOwnerDto extends PartialType(CreateOwnerDto, { skipNullProperties: false }) {}

export class ListOwnersQueryDto extends PaginationQueryDto {
  /** Busca por nome, telefone ou e-mail. */
  @ApiPropertyOptional({ example: 'carlos' })
  @SearchText()
  search?: string;
}

export class OwnerResponse {
  @ApiProperty() id: number;
  @ApiProperty() name: string;
  @ApiProperty({ example: '11999999999' }) phone: string;
  @ApiProperty({ type: String, nullable: true }) email: string | null;
  @ApiProperty({ description: 'Quantidade de pets cadastrados' }) petsCount: number;
  @ApiProperty() createdAt: Date;
  @ApiProperty() updatedAt: Date;
}

export class OwnerDetailResponse extends OwnerResponse {
  @ApiProperty({ type: [PetSummaryResponse] }) pets: PetSummaryResponse[];
}
