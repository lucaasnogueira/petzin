import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNumber, IsOptional, IsPositive, Max } from 'class-validator';
import { IsCalendarDate } from '../../../common/http/validation/is-calendar-date.decorator';
import { MAX_DAILY_RATE } from '../domain/daily-rate';

export class CreateDailyRateDto {
  /** Valor da diária por canil, em reais. */
  @ApiProperty({ example: 90, description: 'Valor por canil por noite (até 2 casas decimais)' })
  @IsNumber(
    { maxDecimalPlaces: 2, allowNaN: false, allowInfinity: false },
    { message: '$property deve ser um número com até 2 casas decimais' },
  )
  @IsPositive({ message: '$property deve ser maior que zero' })
  @Max(MAX_DAILY_RATE, { message: '$property deve ser no máximo $constraint1' })
  amount: number;

  /** A partir de quando o novo valor vale. Não é permitido alterar preços do passado. */
  @ApiProperty({ example: '2027-01-01', format: 'date' })
  @IsCalendarDate()
  validFrom: string;
}

export class EffectiveRateQueryDto {
  @ApiPropertyOptional({ format: 'date', description: 'Padrão: hoje' })
  @IsOptional()
  @IsCalendarDate()
  date?: string;
}

export class DailyRateResponse {
  @ApiProperty() id: number;
  @ApiProperty({ example: '80.00', description: 'Decimal em string para preservar precisão' })
  amount: string;
  @ApiProperty({ format: 'date' }) validFrom: string;
  @ApiProperty() createdAt: Date;
}
