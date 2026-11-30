/** Códigos SQLSTATE do PostgreSQL tratados pela aplicação. */
export const PgErrorCode = {
  NumericValueOutOfRange: '22003',
  InvalidDatetimeFormat: '22007',
  DatetimeFieldOverflow: '22008',
  NotNullViolation: '23502',
  ForeignKeyViolation: '23503',
  UniqueViolation: '23505',
  CheckViolation: '23514',
  ExclusionViolation: '23P01',
  SerializationFailure: '40001',
  DeadlockDetected: '40P01',
} as const;

interface PgError {
  code: string;
  constraint?: string;
}

/**
 * O Drizzle embrulha o erro do driver em `cause`; procuramos o erro original
 * do PostgreSQL percorrendo a cadeia.
 */
export function findPgError(error: unknown): PgError | undefined {
  let current: unknown = error;
  for (let depth = 0; current && depth < 5; depth++) {
    if (isPgErrorShape(current)) return current;
    current = (current as { cause?: unknown }).cause;
  }
  return undefined;
}

/** Aguarda uma escrita e troca a violação da UNIQUE informada por um erro de domínio. */
export async function mapUniqueViolation<T>(
  write: Promise<T>,
  constraint: string,
  toDomainError: () => Error,
): Promise<T> {
  try {
    return await write;
  } catch (error) {
    const pgError = findPgError(error);
    if (pgError?.code === PgErrorCode.UniqueViolation && pgError.constraint === constraint) {
      throw toDomainError();
    }
    throw error;
  }
}

function isPgErrorShape(value: unknown): value is PgError {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof (value as { code?: unknown }).code === 'string' &&
    /^[0-9A-Z]{5}$/.test((value as { code: string }).code)
  );
}
