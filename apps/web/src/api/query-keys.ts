/**
 * Chaves de cache do TanStack Query em um só lugar. Invalidar `all` após uma mutação atualiza
 * listas e detalhes do recurso; `lists` atualiza apenas as listas.
 */
export const queryKeys = {
  owners: {
    all: ['owners'] as const,
    lists: ['owners', 'list'] as const,
    list: (params: object) => ['owners', 'list', params] as const,
    options: (params: object) => ['owners', 'list', 'options', params] as const,
    detail: (id: number) => ['owners', 'detail', id] as const,
  },
  breeds: {
    all: ['breeds'] as const,
    list: (params: object) => ['breeds', 'list', params] as const,
    options: (params: object) => ['breeds', 'options', params] as const,
  },
  pets: {
    all: ['pets'] as const,
    lists: ['pets', 'list'] as const,
    list: (params: object) => ['pets', 'list', params] as const,
    detail: (id: number) => ['pets', 'detail', id] as const,
    reservations: (id: number, params: object) => ['pets', 'reservations', id, params] as const,
    healthRecords: (id: number) => ['pets', 'health-records', id] as const,
  },
  reservations: {
    all: ['reservations'] as const,
    list: (params: object) => ['reservations', 'list', params] as const,
    detail: (id: number) => ['reservations', 'detail', id] as const,
  },
  availability: {
    all: ['availability'] as const,
    check: (checkIn: string, checkOut: string) =>
      ['availability', 'check', checkIn, checkOut] as const,
    occupancy: (from: string, to: string) => ['availability', 'occupancy', from, to] as const,
  },
  kennels: { all: ['kennels'] as const },
  dailyRates: { all: ['daily-rates'] as const },
};
