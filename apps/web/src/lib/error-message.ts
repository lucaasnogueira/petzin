import { ApiError } from '@/api/http';

/** Mensagem da API quando houver; senão, a alternativa informada. */
export function errorMessage(error: unknown, fallback: string): string {
  return error instanceof ApiError ? error.message : fallback;
}
