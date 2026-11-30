import { ConflictError } from '../../../common/domain/domain.errors';
import { ensureCancellable, reservationPhase } from './reservation';

describe('reservationPhase', () => {
  const stay = { checkIn: '2030-06-10', checkOut: '2030-06-12', status: 'CONFIRMED' as const };

  it.each([
    ['2030-06-09', 'UPCOMING'],
    ['2030-06-10', 'IN_PROGRESS'],
    ['2030-06-11', 'IN_PROGRESS'],
    ['2030-06-12', 'FINISHED'],
  ])('em %s a fase é %s', (today, phase) => {
    expect(reservationPhase(stay, today)).toBe(phase);
  });

  it('reserva cancelada é sempre CANCELLED', () => {
    expect(reservationPhase({ ...stay, status: 'CANCELLED' }, '2030-06-01')).toBe('CANCELLED');
  });
});

describe('ensureCancellable', () => {
  const stay = {
    id: 1,
    checkIn: '2030-06-12',
    checkOut: '2030-06-14',
    status: 'CONFIRMED' as const,
  };

  it('permite cancelar antes do dia de entrada', () => {
    expect(() => ensureCancellable(stay, '2030-06-11')).not.toThrow();
  });

  it.each([
    [{ ...stay, status: 'CANCELLED' as const }, '2030-06-01', 'RESERVATION_ALREADY_CANCELLED'],
    [stay, '2030-06-12', 'RESERVATION_ALREADY_STARTED'],
    [stay, '2030-06-20', 'RESERVATION_ALREADY_STARTED'],
  ])('rejeita com %#', (reservation, today, code) => {
    expect(() => ensureCancellable(reservation, today)).toThrow(ConflictError);
    expect(() => ensureCancellable(reservation, today)).toThrow(
      expect.objectContaining({ code }) as Error,
    );
  });
});
