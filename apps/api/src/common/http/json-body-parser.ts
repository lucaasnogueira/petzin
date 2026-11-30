import { HttpStatus, type INestApplication } from '@nestjs/common';
import { json, type NextFunction, type Request, type Response } from 'express';
import { RequestError } from './request.error';

const BODY_LIMIT = '100kb';

/**
 * Parser de JSON próprio (o padrão do Nest é desligado em NestFactory.create).
 * O Nest converte erros de parse em um BadRequestException genérico e perde o tipo original;
 * aqui eles viram erros com código estável: MALFORMED_REQUEST_BODY e PAYLOAD_TOO_LARGE.
 */
export function useJsonBodyParser(app: INestApplication): void {
  app.use(json({ limit: BODY_LIMIT }));
  app.use((error: unknown, _request: Request, _response: Response, next: NextFunction) => {
    next(translateParserError(error));
  });
}

function translateParserError(error: unknown): unknown {
  switch ((error as { type?: unknown } | null)?.type) {
    case 'entity.parse.failed':
      return new RequestError(
        HttpStatus.BAD_REQUEST,
        'MALFORMED_REQUEST_BODY',
        'O corpo da requisição não é um JSON válido.',
      );
    case 'entity.too.large':
      return new RequestError(
        HttpStatus.PAYLOAD_TOO_LARGE,
        'PAYLOAD_TOO_LARGE',
        `O corpo da requisição excede ${BODY_LIMIT}.`,
      );
    default:
      return error;
  }
}
