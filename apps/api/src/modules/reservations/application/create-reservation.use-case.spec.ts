import type { TransactionRunner } from '../../../common/application/transaction-runner';
import type { Kennel } from '../../kennels/domain/kennel';
import type { KennelsRepository } from '../../kennels/application/kennels.repository';
import type { OwnersRepository } from '../../owners/application/owners.repository';
import type { PetsRepository } from '../../pets/application/pets.repository';
import type { PetForStay } from '../../pets/domain/pet';
import type { PricingService } from '../../pricing/application/pricing.service';
import {
  type CreateReservationCommand,
  CreateReservationUseCase,
} from './create-reservation.use-case';
import type { ReservationsRepository } from './reservations.repository';

const TODAY = '2030-06-10';
const REX: PetForStay = { id: 1, name: 'Rex', ownerId: 10, species: 'DOG' };
const BOLINHA: PetForStay = { id: 2, name: 'Bolinha', ownerId: 10, species: 'DOG' };
const KENNELS: Kennel[] = [
  { id: 101, number: 1, active: true },
  { id: 102, number: 2, active: true },
];

/** Monta o caso de uso com portas em memória: sem Nest, sem banco, sem HTTP. */
function setup({ available = KENNELS }: { available?: Kennel[] } = {}) {
  const steps: string[] = [];
  const reservations = {
    findPetConflicts: jest.fn().mockResolvedValue([]),
    create: jest.fn(() => {
      steps.push('create');
      return Promise.resolve(901);
    }),
  };
  const owners = { exists: jest.fn((id: number) => Promise.resolve(id === 10)) };
  const pets = {
    findForStay: jest.fn((ids: number[]) =>
      Promise.resolve([REX, BOLINHA].filter((pet) => ids.includes(pet.id))),
    ),
  };
  const kennels = {
    lockSchedule: jest.fn(() => {
      steps.push('lock');
      return Promise.resolve();
    }),
    findById: jest.fn((id: number) => Promise.resolve(KENNELS.find((kennel) => kennel.id === id))),
    findAvailable: jest.fn(() => {
      steps.push('findAvailable');
      return Promise.resolve(available);
    }),
  };
  const pricing = { getEffectiveRate: jest.fn().mockResolvedValue({ amount: '80.00' }) };
  const transactions: TransactionRunner = { run: (work) => work() };

  const useCase = new CreateReservationUseCase(
    reservations as unknown as ReservationsRepository,
    owners as unknown as OwnersRepository,
    pets as unknown as PetsRepository,
    kennels as unknown as KennelsRepository,
    pricing as unknown as PricingService,
    transactions,
    { today: () => TODAY },
  );
  const execute = (overrides: Partial<CreateReservationCommand> = {}) =>
    useCase.execute({
      ownerId: 10,
      petIds: [REX.id, BOLINHA.id],
      checkIn: '2030-06-15',
      checkOut: '2030-06-20',
      ...overrides,
    });
  return { execute, reservations, kennels, steps };
}

describe('CreateReservationUseCase', () => {
  it('reserva o primeiro canil livre e cobra por canil, não por pet', async () => {
    const { execute, reservations } = setup();

    await expect(execute()).resolves.toBe(901);
    expect(reservations.create).toHaveBeenCalledWith({
      ownerId: 10,
      petIds: [1, 2],
      kennelId: 101,
      checkIn: '2030-06-15',
      checkOut: '2030-06-20',
      nights: 5,
      dailyRate: '80.00',
      totalAmount: '400.00',
      notes: null,
    });
  });

  it('trava a agenda antes de consultar vagas e gravar', async () => {
    const { execute, steps } = setup();
    await execute();
    expect(steps).toEqual(['lock', 'findAvailable', 'create']);
  });

  it('usa o canil pedido quando ele está livre', async () => {
    const { execute, reservations } = setup();
    await execute({ kennelId: 102 });
    expect(reservations.create).toHaveBeenCalledWith(expect.objectContaining({ kennelId: 102 }));
  });

  it('recusa período inválido sem abrir transação', async () => {
    const { execute, kennels } = setup();
    await expect(execute({ checkOut: '2030-06-15' })).rejects.toMatchObject({
      code: 'INVALID_STAY_PERIOD',
    });
    expect(kennels.lockSchedule).not.toHaveBeenCalled();
  });

  it.each([
    ['hotel lotado', { available: [] }, {}, 'HOTEL_FULL'],
    ['canil pedido ocupado', { available: [KENNELS[0]] }, { kennelId: 102 }, 'KENNEL_UNAVAILABLE'],
    ['canil inexistente', {}, { kennelId: 999 }, 'KENNEL_NOT_FOUND'],
    ['tutor inexistente', {}, { ownerId: 99 }, 'OWNER_NOT_FOUND'],
    ['pet inexistente', {}, { petIds: [1, 77] }, 'PET_NOT_FOUND'],
  ])('recusa %s', async (_case, world, command, code) => {
    const { execute, reservations } = setup(world);
    await expect(execute(command)).rejects.toMatchObject({ code });
    expect(reservations.create).not.toHaveBeenCalled();
  });

  it('recusa pet que já tem reserva no período', async () => {
    const { execute, reservations } = setup();
    reservations.findPetConflicts.mockResolvedValue([
      { petId: 1, petName: 'Rex', reservationId: 7, checkIn: '2030-06-14', checkOut: '2030-06-16' },
    ]);
    await expect(execute()).rejects.toMatchObject({
      code: 'PET_ALREADY_BOOKED',
      message: 'Rex já tem reserva confirmada que cruza o período solicitado.',
    });
  });
});
