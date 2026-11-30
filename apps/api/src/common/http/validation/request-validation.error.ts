import { BadRequestException, type ValidationError } from '@nestjs/common';

export interface FieldError {
  field: string;
  messages: string[];
}

/** Erro 400 com a lista de campos inválidos, gerado pelo ValidationPipe global. */
export class RequestValidationError extends BadRequestException {
  constructor(readonly fieldErrors: FieldError[]) {
    super('Um ou mais campos da requisição são inválidos.');
  }

  static fromValidationErrors(errors: ValidationError[]): RequestValidationError {
    return new RequestValidationError(flatten(errors));
  }
}

function flatten(errors: ValidationError[], parentPath = ''): FieldError[] {
  return errors.flatMap((error) => {
    const field = parentPath ? `${parentPath}.${error.property}` : error.property;
    const own: FieldError[] = error.constraints
      ? [
          {
            field,
            messages: Object.entries(error.constraints).map(([rule, message]) =>
              translate(rule, message),
            ),
          },
        ]
      : [];
    return [...own, ...flatten(error.children ?? [], field)];
  });
}

/** Mensagens padrão do class-validator que não personalizamos nos DTOs. */
function translate(rule: string, message: string): string {
  if (rule === 'whitelistValidation') return 'campo não permitido';
  return message;
}
