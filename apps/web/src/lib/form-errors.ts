import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';
import { ApiError } from '@/api/http';

/** Leva os erros de campo devolvidos pela API (400 VALIDATION_FAILED) para os inputs. */
export function applyApiFieldErrors<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
  fields: Array<Path<T>>,
): void {
  if (!(error instanceof ApiError)) return;
  for (const field of fields) {
    const messages = error.messagesFor(field);
    if (messages.length > 0) setError(field, { type: 'server', message: messages.join('; ') });
  }
}
