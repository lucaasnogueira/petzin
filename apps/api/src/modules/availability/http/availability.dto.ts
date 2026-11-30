import { ApiProperty } from '@nestjs/swagger';
import { IsCalendarDate } from '../../../common/http/validation/is-calendar-date.decorator';

export class AvailabilityQueryDto {
  @ApiProperty({ example: '2027-06-10', format: 'date' })
  @IsCalendarDate()
  checkIn: string;

  @ApiProperty({ example: '2027-06-15', format: 'date' })
  @IsCalendarDate()
  checkOut: string;
}

export class OccupancyQueryDto {
  @ApiProperty({ example: '2027-06-01', format: 'date' })
  @IsCalendarDate()
  from: string;

  /** Exclusivo. Intervalo máximo de 92 dias. */
  @ApiProperty({ example: '2027-06-30', format: 'date' })
  @IsCalendarDate()
  to: string;
}

class AvailableKennel {
  @ApiProperty() id: number;
  @ApiProperty() number: number;
}

export class AvailabilityResponse {
  @ApiProperty({ format: 'date' }) checkIn: string;
  @ApiProperty({ format: 'date' }) checkOut: string;
  @ApiProperty() nights: number;
  @ApiProperty({ description: 'Há ao menos um canil livre em todo o período' }) available: boolean;
  @ApiProperty() totalKennels: number;
  @ApiProperty() availableKennelsCount: number;
  @ApiProperty({ type: [AvailableKennel] }) availableKennels: AvailableKennel[];
  @ApiProperty({ example: '80.00' }) dailyRate: string;
  @ApiProperty({ example: '400.00', description: 'Valor estimado por canil' })
  estimatedTotal: string;
}

class OccupancyDay {
  @ApiProperty({ format: 'date' }) date: string;
  @ApiProperty() occupied: number;
  @ApiProperty() available: number;
  @ApiProperty({ example: 0.4, description: 'De 0 a 1' }) occupancyRate: number;
}

export class OccupancyResponse {
  @ApiProperty() totalKennels: number;
  @ApiProperty({ type: [OccupancyDay] }) days: OccupancyDay[];
}
