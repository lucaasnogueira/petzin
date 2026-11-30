import { applyDecorators, Injectable, type PipeTransform } from '@nestjs/common';
import { IsInt, Max, Min } from 'class-validator';
import { RequestValidationError } from './request-validation.error';

/** Maior valor de uma coluna INTEGER/SERIAL: acima disso o PostgreSQL rejeita a consulta. */
const MAX_ID = 2_147_483_647;

const MESSAGE = 'deve ser um número inteiro positivo';

/** Valida um id (ou, com `each`, uma lista de ids) no corpo ou na query. */
export function IsId({ each = false } = {}): PropertyDecorator {
  const options = { each, message: `$property ${MESSAGE}` };
  return applyDecorators(IsInt(options), Min(1, options), Max(MAX_ID, options));
}

/** Converte o parâmetro de rota em id; "abc", "-1" e "1.5" viram 400. */
@Injectable()
export class IdParamPipe implements PipeTransform<string, number> {
  transform(value: string, metadata: { data?: string }): number {
    const id = Number(value);
    if (!/^\d+$/.test(value) || id < 1 || id > MAX_ID) {
      throw new RequestValidationError([{ field: metadata.data ?? 'id', messages: [MESSAGE] }]);
    }
    return id;
  }
}
