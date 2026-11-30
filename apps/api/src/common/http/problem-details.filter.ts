import { type ArgumentsHost, Catch, type ExceptionFilter, Logger } from '@nestjs/common';
import type { Request, Response } from 'express';
import { toProblem } from './problem-mapper';
import { REQUEST_ID_HEADER } from './request-id.middleware';

const TITLES: Record<number, string> = {
  400: 'Requisição inválida',
  404: 'Não encontrado',
  409: 'Conflito',
  413: 'Corpo grande demais',
  422: 'Regra de negócio violada',
  500: 'Erro interno',
  503: 'Serviço indisponível',
};

/**
 * Ponto único de tradução de erros para HTTP, no formato Problem Details (RFC 9457). Nenhum
 * controller monta resposta de erro: eles lançam exceções e este filtro garante o contrato.
 */
@Catch()
export class ProblemDetailsFilter implements ExceptionFilter {
  private readonly logger = new Logger(ProblemDetailsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const http = host.switchToHttp();
    const request = http.getRequest<Request>();
    const response = http.getResponse<Response>();

    const problem = toProblem(exception);
    if (problem.status >= 500) {
      this.logger.error(
        `${request.method} ${request.originalUrl} falhou`,
        exception instanceof Error ? exception.stack : String(exception),
      );
    }

    response
      .status(problem.status)
      .type('application/problem+json')
      .json({
        type: `/problems/${problem.code.toLowerCase().replaceAll('_', '-')}`,
        title: TITLES[problem.status] ?? 'Erro',
        instance: request.originalUrl,
        requestId: response.getHeader(REQUEST_ID_HEADER),
        ...problem,
      });
  }
}
