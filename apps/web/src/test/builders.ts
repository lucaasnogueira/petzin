import type { OwnerDetail, Page, Pet, Reservation } from '@/api/types';

/** Objetos de exemplo para os testes; informe só o que importa em cada caso. */

export function buildReservation(overrides: Partial<Reservation> = {}): Reservation {
  return {
    id: 1,
    status: 'CONFIRMED',
    phase: 'UPCOMING',
    checkIn: '2030-06-10',
    checkOut: '2030-06-15',
    nights: 5,
    dailyRate: '80.00',
    totalAmount: '400.00',
    notes: null,
    owner: { id: 1, name: 'Carlos Almeida', phone: '11999999999' },
    kennel: { id: 5, number: 5 },
    pets: [
      { id: 1, name: 'Rex', species: 'DOG', breed: 'Labrador' },
      { id: 2, name: 'Bolinha', species: 'DOG', breed: 'Poodle' },
    ],
    cancelledAt: null,
    createdAt: '2030-06-01T10:00:00Z',
    ...overrides,
  };
}

export function buildOwner(overrides: Partial<OwnerDetail> = {}): OwnerDetail {
  return {
    id: 1,
    name: 'Carlos Almeida',
    phone: '11999999999',
    email: null,
    petsCount: 0,
    pets: [],
    createdAt: '2030-06-01T10:00:00Z',
    updatedAt: '2030-06-01T10:00:00Z',
    ...overrides,
  };
}

export function buildPet(overrides: Partial<Pet> = {}): Pet {
  return {
    id: 1,
    name: 'Rex',
    species: 'DOG',
    breed: null,
    birthDate: null,
    notes: null,
    owner: { id: 1, name: 'Carlos Almeida', phone: '11999999999' },
    createdAt: '2030-06-01T10:00:00Z',
    updatedAt: '2030-06-01T10:00:00Z',
    ...overrides,
  };
}

export function buildPage<T>(data: T[]): Page<T> {
  return { data, meta: { page: 1, pageSize: 20, total: data.length, totalPages: 1 } };
}
