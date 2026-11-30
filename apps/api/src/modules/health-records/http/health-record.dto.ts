import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional } from 'class-validator';
import { IsCalendarDate } from '../../../common/http/validation/is-calendar-date.decorator';
import { RequiredText } from '../../../common/http/validation/text';
import { HEALTH_RECORD_TYPES, type HealthRecordType } from '../domain/health-record';

const TYPE_MESSAGE = `$property deve ser um de: ${HEALTH_RECORD_TYPES.join(', ')}`;

export class CreateHealthRecordDto {
  @ApiProperty({ enum: HEALTH_RECORD_TYPES, example: 'VACCINE' })
  @IsIn(HEALTH_RECORD_TYPES, { message: TYPE_MESSAGE })
  type: HealthRecordType;

  @ApiProperty({ example: 'V10 — reforço anual', maxLength: 1000 })
  @RequiredText(1000, { multiline: true })
  description: string;

  @ApiProperty({ example: '2025-03-10', format: 'date', description: 'Data do evento de saúde' })
  @IsCalendarDate()
  recordedAt: string;
}

export class ListHealthRecordsQueryDto {
  @ApiPropertyOptional({ enum: HEALTH_RECORD_TYPES })
  @IsOptional()
  @IsIn(HEALTH_RECORD_TYPES, { message: TYPE_MESSAGE })
  type?: HealthRecordType;
}

export class HealthRecordResponse {
  @ApiProperty() id: number;
  @ApiProperty() petId: number;
  @ApiProperty({ enum: HEALTH_RECORD_TYPES }) type: HealthRecordType;
  @ApiProperty() description: string;
  @ApiProperty({ format: 'date' }) recordedAt: string;
  @ApiProperty() createdAt: Date;
}
