import { buildReservation } from '@/test/builders';
import { summarizeStays } from './today-stays';

describe('summarizeStays', () => {
  it('separa entradas, saídas e hospedados, ignorando canceladas', () => {
    const arriving = buildReservation({ id: 1, checkIn: '2030-06-10', checkOut: '2030-06-12' });
    const leaving = buildReservation({ id: 2, checkIn: '2030-06-08', checkOut: '2030-06-10' });
    const staying = buildReservation({ id: 3, checkIn: '2030-06-09', checkOut: '2030-06-11' });
    const cancelled = buildReservation({
      id: 4,
      checkIn: '2030-06-10',
      checkOut: '2030-06-12',
      status: 'CANCELLED',
    });

    expect(summarizeStays([arriving, leaving, staying, cancelled], '2030-06-10')).toEqual({
      checkIns: [arriving],
      checkOuts: [leaving],
      hosted: [arriving, staying],
      // Dois pets em cada reserva; quem sai hoje não dorme no hotel.
      hostedPets: 4,
    });
  });
});
