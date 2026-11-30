export interface PageRequest {
  page: number;
  pageSize: number;
}

export interface Page<T> {
  data: T[];
  meta: PageRequest & { total: number; totalPages: number };
}

/** O que um repositório devolve: os itens da página e o total sem paginação. */
export interface PageSlice<T> {
  items: T[];
  total: number;
}

export function toPage<T>(
  { items, total }: PageSlice<T>,
  { page, pageSize }: PageRequest,
): Page<T> {
  return {
    data: items,
    meta: { page, pageSize, total, totalPages: Math.ceil(total / pageSize) },
  };
}

export function offsetOf({ page, pageSize }: PageRequest): number {
  return (page - 1) * pageSize;
}
