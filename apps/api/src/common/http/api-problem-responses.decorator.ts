import { applyDecorators } from '@nestjs/common';
import { ApiResponse } from '@nestjs/swagger';

const problemSchema = {
  type: 'object',
  properties: {
    type: { type: 'string', example: '/problems/hotel-full' },
    title: { type: 'string', example: 'Conflito' },
    status: { type: 'integer', example: 409 },
    detail: { type: 'string', example: 'Não há canis disponíveis no período.' },
    instance: { type: 'string', example: '/api/v1/reservations' },
    code: { type: 'string', example: 'HOTEL_FULL' },
    requestId: { type: 'string', format: 'uuid' },
    errors: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          field: { type: 'string' },
          messages: { type: 'array', items: { type: 'string' } },
        },
      },
    },
  },
};

const descriptions: Record<number, string> = {
  400: 'Requisição malformada (validação de campos, datas inexistentes, ids inválidos)',
  404: 'Recurso não encontrado',
  409: 'Conflito com o estado atual',
  422: 'Regra de negócio violada',
};

/** Documenta as respostas de erro (Problem Details) que um endpoint pode devolver. */
export function ApiProblemResponses(...statuses: Array<400 | 404 | 409 | 422>) {
  return applyDecorators(
    ...statuses.map((status) =>
      ApiResponse({
        status,
        description: descriptions[status],
        content: { 'application/problem+json': { schema: problemSchema } },
      }),
    ),
  );
}
