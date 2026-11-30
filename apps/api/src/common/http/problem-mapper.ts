import { HttpException, HttpStatus } from '@nestjs/common';
import { findPgError, PgErrorCode } from '../../database/pg-errors';
import { DomainError, type DomainErrorKind } from '../domain/domain.errors';
import { RequestError } from './request.error';
import { type FieldError, RequestValidationError } from './validation/request-validation.error';

/** A parte do Problem Details que depende do erro; o resto vem da requisição. */
interface Problem {
  status: number;
  code: string;
  detail: string;
  errors?: FieldError[];
  [extension: string]: unknown;
}

const STATUS_BY_KIND: Record<DomainErrorKind, HttpStatus> = {
  NOT_FOUND: HttpStatus.NOT_FOUND,
  CONFLICT: HttpStatus.CONFLICT,
  BUSINESS_RULE: HttpStatus.UNPROCESSABLE_ENTITY,
};

const INVALID_DATE: Problem = {
  status: HttpStatus.BAD_REQUEST,
  code: 'INVALID_DATE',
  detail: 'Data inválida.',
};
const INTEGRITY_RULE_VIOLATION: Problem = {
  status: HttpStatus.UNPROCESSABLE_ENTITY,
  code: 'INTEGRITY_RULE_VIOLATION',
  detail: 'Os dados violam uma regra de integridade.',
};
const CONCURRENT_UPDATE: Problem = {
  status: HttpStatus.CONFLICT,
  code: 'CONCURRENT_UPDATE',
  detail: 'Outra operação alterou os mesmos dados ao mesmo tempo. Tente novamente.',
};

/**
 * Rede de segurança: erros do banco causados pelos dados (e não por falha do servidor) que
 * escaparem das validações da aplicação continuam virando respostas 4xx coerentes.
 */
const PROBLEM_BY_PG_CODE: Record<string, Problem> = {
  [PgErrorCode.ExclusionViolation]: {
    status: HttpStatus.CONFLICT,
    code: 'SCHEDULE_CONFLICT',
    detail: 'O período conflita com outra reserva.',
  },
  [PgErrorCode.UniqueViolation]: {
    status: HttpStatus.CONFLICT,
    code: 'DUPLICATE_RESOURCE',
    detail: 'Já existe um registro com estes dados.',
  },
  [PgErrorCode.ForeignKeyViolation]: {
    status: HttpStatus.CONFLICT,
    code: 'REFERENTIAL_INTEGRITY',
    detail: 'A operação viola um relacionamento entre registros.',
  },
  [PgErrorCode.NumericValueOutOfRange]: {
    status: HttpStatus.UNPROCESSABLE_ENTITY,
    code: 'VALUE_OUT_OF_RANGE',
    detail: 'Um dos valores está fora do intervalo permitido.',
  },
  [PgErrorCode.CheckViolation]: INTEGRITY_RULE_VIOLATION,
  [PgErrorCode.NotNullViolation]: INTEGRITY_RULE_VIOLATION,
  [PgErrorCode.InvalidDatetimeFormat]: INVALID_DATE,
  [PgErrorCode.DatetimeFieldOverflow]: INVALID_DATE,
  [PgErrorCode.DeadlockDetected]: CONCURRENT_UPDATE,
  [PgErrorCode.SerializationFailure]: CONCURRENT_UPDATE,
};

const INTERNAL_ERROR: Problem = {
  status: HttpStatus.INTERNAL_SERVER_ERROR,
  code: 'INTERNAL_ERROR',
  detail: 'Erro inesperado. Tente novamente; se persistir, informe o requestId ao suporte.',
};

export function toProblem(exception: unknown): Problem {
  if (exception instanceof DomainError) {
    return {
      ...exception.details,
      status: STATUS_BY_KIND[exception.kind],
      code: exception.code,
      detail: exception.message,
    };
  }
  if (exception instanceof RequestValidationError) {
    return {
      status: HttpStatus.BAD_REQUEST,
      code: 'VALIDATION_FAILED',
      detail: exception.message,
      errors: exception.fieldErrors,
    };
  }
  if (exception instanceof RequestError) {
    return { status: exception.getStatus(), code: exception.code, detail: exception.message };
  }
  if (exception instanceof HttpException) return fromHttpException(exception);

  const pgError = findPgError(exception);
  return (pgError && PROBLEM_BY_PG_CODE[pgError.code]) ?? INTERNAL_ERROR;
}

/** Exceções do próprio Nest. Um 404 aqui é sempre rota inexistente: recursos usam NotFoundError. */
function fromHttpException(exception: HttpException): Problem {
  const status = exception.getStatus();
  if (status === Number(HttpStatus.NOT_FOUND)) {
    return { status, code: 'ROUTE_NOT_FOUND', detail: 'Esta rota não existe.' };
  }
  return {
    status,
    code: HttpStatus[status] ?? 'HTTP_ERROR',
    detail: exception.message,
  };
}
