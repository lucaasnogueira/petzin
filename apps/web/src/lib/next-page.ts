import type { Page } from '@/api/types';

/** Próxima página de uma consulta infinita; `undefined` quando acabou. */
export function nextPage({ meta }: Page<unknown>): number | undefined {
  return meta.page < meta.totalPages ? meta.page + 1 : undefined;
}
