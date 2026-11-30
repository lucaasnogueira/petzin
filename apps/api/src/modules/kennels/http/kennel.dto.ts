import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean } from 'class-validator';

export class UpdateKennelDto {
  /** Canil inativo (ex.: em manutenção) deixa de receber novas reservas. */
  @ApiProperty({ example: false })
  @IsBoolean()
  active: boolean;
}

export class KennelResponse {
  @ApiProperty() id: number;
  @ApiProperty({ example: 5 }) number: number;
  @ApiProperty() active: boolean;
  @ApiProperty({ description: 'Ocupado por alguma reserva hoje' }) occupiedToday: boolean;
  @ApiProperty({ type: Number, nullable: true }) currentReservationId: number | null;
}
