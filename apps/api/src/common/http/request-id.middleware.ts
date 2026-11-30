import { Logger } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';
import { randomUUID } from 'node:crypto';

export const REQUEST_ID_HEADER = 'X-Request-Id';

const logger = new Logger('HTTP');

/**
 * Primeiro middleware da cadeia: atribui um id à requisição (ou reaproveita um válido recebido),
 * devolve no header, inclui nos erros e registra método, rota, status e duração.
 * Fica antes do parser de JSON para que até erros de corpo malformado tenham requestId.
 */
export function requestIdMiddleware(
  request: Request,
  response: Response,
  next: NextFunction,
): void {
  const incoming = request.header(REQUEST_ID_HEADER);
  const requestId = incoming && /^[\w-]{1,64}$/.test(incoming) ? incoming : randomUUID();
  response.setHeader(REQUEST_ID_HEADER, requestId);

  const startedAt = process.hrtime.bigint();
  response.on('finish', () => {
    if (process.env.NODE_ENV === 'test') return;
    const durationMs = Number(process.hrtime.bigint() - startedAt) / 1e6;
    logger.log(
      `${request.method} ${request.originalUrl} ${response.statusCode} ${durationMs.toFixed(1)}ms [${requestId}]`,
    );
  });
  next();
}
