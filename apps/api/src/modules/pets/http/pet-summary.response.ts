import { ApiProperty } from '@nestjs/swagger';
import { SPECIES, type Species } from '../domain/pet';

/** Resumo do pet embutido nas respostas de tutores e reservas. */
export class PetSummaryResponse {
  @ApiProperty() id: number;
  @ApiProperty() name: string;
  @ApiProperty({ enum: SPECIES }) species: Species;
  @ApiProperty({ type: String, nullable: true }) breed: string | null;
}
