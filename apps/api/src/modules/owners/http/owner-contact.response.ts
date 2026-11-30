import { ApiProperty } from '@nestjs/swagger';

/** Contato do tutor embutido nas respostas de pets e reservas. */
export class OwnerContactResponse {
  @ApiProperty() id: number;
  @ApiProperty() name: string;
  @ApiProperty() phone: string;
}
