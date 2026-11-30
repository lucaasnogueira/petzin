import { HttpException, type HttpStatus } from '@nestjs/common';

/** Erro de protocolo (ex.: corpo que não é JSON) com um `code` estável. */
export class RequestError extends HttpException {
  constructor(
    status: HttpStatus,
    readonly code: string,
    message: string,
  ) {
    super(message, status);
  }
}
