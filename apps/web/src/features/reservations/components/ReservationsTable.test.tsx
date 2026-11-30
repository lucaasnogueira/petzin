import { screen, within } from '@testing-library/react';
import { buildReservation } from '@/test/builders';
import { renderWithProviders } from '@/test/render';
import { AvailabilityQuote } from './AvailabilityQuote';
import { ReservationsTable } from './ReservationsTable';

describe('ReservationsTable', () => {
  it('mostra período, pets, valor e permite cancelar apenas reservas futuras', () => {
    renderWithProviders(
      <ReservationsTable
        reservations={[
          buildReservation({ id: 1, notes: 'Ração própria' }),
          buildReservation({ id: 2, phase: 'IN_PROGRESS' }),
          buildReservation({ id: 3, status: 'CANCELLED', phase: 'CANCELLED' }),
        ]}
      />,
    );

    const rows = screen.getAllByRole('row').slice(1);
    expect(within(rows[0]).getByText('10/06/2030 → 15/06/2030')).toBeInTheDocument();
    expect(within(rows[0]).getByText('5 diárias')).toBeInTheDocument();
    expect(within(rows[0]).getByRole('link', { name: 'Rex' })).toHaveAttribute('href', '/pets/1');
    expect(within(rows[0]).getByText(/400,00/)).toBeInTheDocument();
    expect(within(rows[0]).getByRole('button', { name: /cancelar/i })).toBeInTheDocument();

    expect(within(rows[0]).getByText('Ração própria')).toBeInTheDocument();

    expect(within(rows[1]).getByText('Hospedado')).toBeInTheDocument();
    expect(within(rows[1]).queryByRole('button', { name: /cancelar/i })).not.toBeInTheDocument();
    expect(within(rows[2]).getByText('Cancelada')).toBeInTheDocument();
  });

  it('mostra estado vazio', () => {
    renderWithProviders(<ReservationsTable reservations={[]} />);
    expect(screen.getByText('Nenhuma reserva')).toBeInTheDocument();
  });
});

describe('AvailabilityQuote', () => {
  const base = {
    checkIn: '2030-06-10',
    checkOut: '2030-06-12',
    nights: 2,
    totalKennels: 15,
    availableKennels: [],
    dailyRate: '80.00',
    estimatedTotal: '160.00',
  };

  it('mostra vagas e valor estimado', () => {
    renderWithProviders(
      <AvailabilityQuote
        availability={{
          isFetching: false,
          error: null,
          data: { ...base, available: true, availableKennelsCount: 3 },
        }}
      />,
    );
    expect(screen.getByText('3 de 15 canis livres')).toBeInTheDocument();
    expect(screen.getByText(/160,00/)).toBeInTheDocument();
  });

  it('avisa quando o hotel está lotado', () => {
    renderWithProviders(
      <AvailabilityQuote
        availability={{
          isFetching: false,
          error: null,
          data: { ...base, available: false, availableKennelsCount: 0 },
        }}
      />,
    );
    expect(screen.getByText('Hotel lotado nessas datas')).toBeInTheDocument();
  });
});
