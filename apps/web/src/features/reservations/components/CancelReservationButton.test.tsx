import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { buildReservation } from '@/test/builders';
import { mockApi } from '@/test/http';
import { renderWithProviders } from '@/test/render';
import { CancelReservationButton } from './CancelReservationButton';

describe('CancelReservationButton', () => {
  afterEach(() => vi.restoreAllMocks());

  const reservation = buildReservation({ id: 7 });

  it('só cancela depois da confirmação', async () => {
    const api = mockApi({ 'PATCH /reservations/7/cancel': reservation });
    renderWithProviders(<CancelReservationButton reservation={reservation} />);

    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
    expect(screen.getByText(/reserva de Rex e Bolinha \(10\/06\/2030/)).toBeInTheDocument();
    expect(api).not.toHaveBeenCalled();

    await userEvent.click(screen.getByRole('button', { name: 'Cancelar reserva' }));
    expect(await screen.findByText('Reserva cancelada e canil liberado.')).toBeInTheDocument();
    expect(api).toHaveBeenCalledTimes(1);
  });

  it('não faz nada se o usuário voltar atrás', async () => {
    const api = mockApi({});
    renderWithProviders(<CancelReservationButton reservation={reservation} />);

    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
    await userEvent.click(screen.getByRole('button', { name: 'Voltar' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(api).not.toHaveBeenCalled();
  });
});
