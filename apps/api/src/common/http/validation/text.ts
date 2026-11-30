import { applyDecorators } from '@nestjs/common';
import { Transform } from 'class-transformer';
import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

interface TextOptions {
  /** Preserva quebras de linha (observações, descrições). */
  multiline?: boolean;
}

/** Transforma apenas strings; outros tipos seguem intactos para a validação. */
export const TransformString = (transform: (value: string) => string | null): PropertyDecorator =>
  Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? transform(value) : value,
  );

/** Apara as pontas, colapsa espaços e descarta o caractere nulo, que o PostgreSQL não aceita. */
export function normalizeText(value: string, { multiline = false }: TextOptions = {}): string {
  const text = value.replaceAll('\0', '');
  const collapsed = multiline
    ? text.replace(/\r\n?/g, '\n').replace(/[^\S\n]+/g, ' ')
    : text.replace(/\s+/g, ' ');
  return collapsed.trim();
}

const IsTextUpTo = (max: number): PropertyDecorator =>
  applyDecorators(
    IsString({ message: '$property deve ser um texto' }),
    MaxLength(max, { message: '$property deve ter no máximo $constraint1 caracteres' }),
  );

export const RequiredText = (max: number, options?: TextOptions): PropertyDecorator =>
  applyDecorators(
    TransformString((value) => normalizeText(value, options)),
    IsTextUpTo(max),
    IsNotEmpty({ message: '$property é obrigatório' }),
  );

/** Campo opcional que pode ser limpo: texto vazio vira null. */
export const NullableText = (max: number, options?: TextOptions): PropertyDecorator =>
  applyDecorators(
    TransformString((value) => normalizeText(value, options) || null),
    IsOptional(),
    IsTextUpTo(max),
  );

/** Termo de busca opcional. */
export const SearchText = (): PropertyDecorator =>
  applyDecorators(
    TransformString((value) => normalizeText(value)),
    IsOptional(),
    IsTextUpTo(100),
  );
