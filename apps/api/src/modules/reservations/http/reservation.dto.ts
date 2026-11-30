import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  ArrayUnique,
  IsArray,
  IsIn,
  IsOptional,
} from 'class-validator';
import { PaginationQueryDto } from '../../../common/http/pagination.dto';
import { IsId } from '../../../common/http/validation/id';
import { IsCalendarDate } from '../../../common/http/validation/is-calendar-date.decorator';
import { NullableText } from '../../../common/http/validation/text';
import { OwnerContactResponse } from '../../owners/http/owner-contact.response';
import { PetSummaryResponse } from '../../pets/http/pet-summary.response';
import {
  RESERVATION_PHASES,
  RESERVATION_STATUSES,
  type ReservationPhase,
  type ReservationStatus,
} from '../domain/reservation';

export class CreateReservationDto {
  @ApiProperty({ example: 1 })
  @IsId()
  ownerId: number;

  /** Pets que vão dividir o canil (1 ou 2, do mesmo tutor). */
  @ApiProperty({ example: [1, 2], type: [Number] })
  @IsArray()
  @ArrayMinSize(1, { message: '$property deve ter ao menos 1 pet' })
  // Só protege contra listas gigantes: o limite de 2 por canil é regra de domínio (422).
  @ArrayMaxSize(10, { message: '$property deve ter no máximo $constraint1 itens' })
  @ArrayUnique({ message: '$property não pode ter ids repetidos' })
  @IsId({ each: true })
  petIds: number[];

  @ApiProperty({ example: '2027-06-10', format: 'date' })
  @IsCalendarDate()
  checkIn: string;

  /** Dia da saída: não é cobrado e libera o canil para outra entrada no mesmo dia. */
  @ApiProperty({ example: '2027-06-15', format: 'date' })
  @IsCalendarDate()
  checkOut: string;

  /** Opcional: se omitido, o sistema escolhe o primeiro canil livre. */
  @ApiPropertyOptional({ example: 5, type: Number, nullable: true })
  @IsOptional()
  @IsId()
  kennelId?: number | null;

  @ApiPropertyOptional({ example: 'Trazer ração própria', maxLength: 500, nullable: true })
  @NullableText(500, { multiline: true })
  notes?: string | null;
}

export class ListReservationsQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ enum: RESERVATION_PHASES, description: 'Fase calculada a partir de hoje' })
  @IsOptional()
  @IsIn(RESERVATION_PHASES)
  phase?: ReservationPhase;

  @ApiPropertyOptional()
  @Type(() => Number)
  @IsOptional()
  @IsId()
  ownerId?: number;

  @ApiPropertyOptional()
  @Type(() => Number)
  @IsOptional()
  @IsId()
  petId?: number;

  /** Reservas cujo período cruza [from, to). */
  @ApiPropertyOptional({ format: 'date' })
  @IsOptional()
  @IsCalendarDate()
  from?: string;

  @ApiPropertyOptional({ format: 'date' })
  @IsOptional()
  @IsCalendarDate()
  to?: string;

  @ApiPropertyOptional({
    enum: ['asc', 'desc'],
    default: 'desc',
    description: 'Ordenação por data de entrada',
  })
  @IsOptional()
  @IsIn(['asc', 'desc'])
  order: 'asc' | 'desc' = 'desc';
}

class ReservationKennelResponse {
  @ApiProperty() id: number;
  @ApiProperty() number: number;
}

export class ReservationResponse {
  @ApiProperty() id: number;
  @ApiProperty({ enum: RESERVATION_STATUSES }) status: ReservationStatus;
  @ApiProperty({ enum: RESERVATION_PHASES }) phase: ReservationPhase;
  @ApiProperty({ format: 'date' }) checkIn: string;
  @ApiProperty({ format: 'date' }) checkOut: string;
  @ApiProperty({ example: 5 }) nights: number;
  @ApiProperty({ example: '80.00' }) dailyRate: string;
  @ApiProperty({ example: '400.00' }) totalAmount: string;
  @ApiProperty({ type: String, nullable: true }) notes: string | null;
  @ApiProperty({ type: OwnerContactResponse }) owner: OwnerContactResponse;
  @ApiProperty({ type: ReservationKennelResponse }) kennel: ReservationKennelResponse;
  @ApiProperty({ type: [PetSummaryResponse] }) pets: PetSummaryResponse[];
  @ApiProperty({ type: Date, nullable: true }) cancelledAt: Date | null;
  @ApiProperty() createdAt: Date;
}
