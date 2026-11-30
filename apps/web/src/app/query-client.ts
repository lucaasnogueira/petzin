import { QueryClient } from '@tanstack/react-query';
import { ApiError } from '@/api/http';

const MAX_RETRIES = 2;

/** Erros 4xx são definitivos (404, 422...): não adianta repetir. */
function isDefinitive(error: Error): boolean {
  return error instanceof ApiError && error.status >= 400 && error.status < 500;
}

export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 15_000,
        retry: (failureCount, error) => !isDefinitive(error) && failureCount < MAX_RETRIES,
      },
    },
  });
}
