import { ValidationPipe } from '@nestjs/common';
import { RequestValidationError } from './request-validation.error';

export function createValidationPipe(): ValidationPipe {
  return new ValidationPipe({
    transform: true,
    whitelist: true,
    forbidNonWhitelisted: true,
    exceptionFactory: (errors) => RequestValidationError.fromValidationErrors(errors),
  });
}
