import { screen } from '@testing-library/react';
import { buildReservation } from '@/test/builders';
import { renderWithProviders } from '@/test/render';
import { StayList } from './StayList';

describe('StayList', () => {
  it('no perfil do pet, diz com quem ele divide o canil', () => {
    const alone = buildReservation({
      id: 2,
      pets: [{ id: 1, name: 'Rex', species: 'DOG', breed: null }],
    });
    renderWithProviders(<StayList petId={1} reservations={[buildReservation(), alone]} />);
    expect(screen.getByText('5 diárias, com Bolinha')).toBeInTheDocument();
    expect(screen.getByText('5 diárias, sozinho no canil')).toBeInTheDocument();
  });

  it('no perfil do tutor, lista os pets da reserva', () => {
    renderWithProviders(<StayList reservations={[buildReservation()]} />);
    expect(screen.getByText('5 diárias, Rex e Bolinha')).toBeInTheDocument();
  });

  it('mostra estado vazio', () => {
    renderWithProviders(<StayList reservations={[]} />);
    expect(screen.getByText('Nenhuma hospedagem')).toBeInTheDocument();
  });
});
