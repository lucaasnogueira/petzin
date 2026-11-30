import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { buildOwner, buildPage, buildPet, buildReservation } from '@/test/builders';
import { lastBody, mockApi } from '@/test/http';
import { renderWithProviders } from '@/test/render';
import { ReservationForm } from './ReservationForm';

const owner = buildOwner({ id: 1 });
const availability = {
  checkIn: '2030-06-10',
  checkOut: '2030-06-11',
  nights: 1,
  available: true,
  totalKennels: 15,
  availableKennelsCount: 2,
  availableKennels: [
    { id: 101, number: 1 },
    { id: 102, number: 2 },
  ],
  dailyRate: '80.00',
  estimatedTotal: '80.00',
};

function setup(overrides: Record<string, unknown> = {}) {
  const api = mockApi({
    'GET /owners': buildPage([owner]),
    'GET /owners/1': owner,
    'GET /pets': buildPage([
      buildPet({ id: 1, name: 'Rex', species: 'DOG' }),
      buildPet({ id: 2, name: 'Bolinha', species: 'DOG' }),
      buildPet({ id: 3, name: 'Mia', species: 'CAT' }),
    ]),
    'GET /availability': availability,
    'POST /reservations': buildReservation({ id: 901 }),
    ...overrides,
  });
  const onCreated = vi.fn();
  renderWithProviders(
    <ReservationForm initialOwnerId={1} initialPetId={1} onCreated={onCreated} />,
  );
  return { api, onCreated };
}

describe('ReservationForm', () => {
  afterEach(() => vi.restoreAllMocks());

  const submit = () => screen.getByRole('button', { name: 'Confirmar reserva' });

  it('reserva um canil para dois cachorros do tutor', async () => {
    const { api, onCreated } = setup();

    expect(await screen.findByRole('checkbox', { name: /Rex/ })).toBeChecked();
    await userEvent.click(screen.getByRole('checkbox', { name: /Bolinha/ }));
    expect(await screen.findByText('2 de 15 canis livres')).toBeInTheDocument();
    await userEvent.selectOptions(screen.getByLabelText('Canil'), 'Canil 2');
    await userEvent.type(screen.getByLabelText('Observações'), 'Ração própria');
    await userEvent.click(submit());

    await waitFor(() => expect(onCreated).toHaveBeenCalled());
    expect(lastBody(api, 'POST')).toMatchObject({
      ownerId: 1,
      petIds: [1, 2],
      kennelId: 102,
      notes: 'Ração própria',
    });
  });

  it('impede dividir o canil com um gato', async () => {
    setup();
    await userEvent.click(await screen.findByRole('checkbox', { name: /Mia/ }));
    expect(screen.getByText(/só cachorros podem dividir o canil/i)).toBeInTheDocument();
    expect(submit()).toBeDisabled();
  });

  it('impede reservar com o hotel lotado', async () => {
    setup({
      'GET /availability': {
        ...availability,
        available: false,
        availableKennelsCount: 0,
        availableKennels: [],
      },
    });
    expect(await screen.findByText('Hotel lotado nessas datas')).toBeInTheDocument();
    expect(submit()).toBeDisabled();
  });

  it('exige ao menos um pet', async () => {
    setup();
    await userEvent.click(await screen.findByRole('checkbox', { name: /Rex/ }));
    await userEvent.click(submit());
    expect(await screen.findByText('Selecione ao menos 1 pet')).toBeInTheDocument();
  });
});
