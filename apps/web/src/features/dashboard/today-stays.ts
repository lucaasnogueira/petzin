import type { Reservation } from '@/api/types';

export interface TodayStays {
  checkIns: Reservation[];
  checkOuts: Reservation[];
  hostedPets: number;
}

/** Separa as reservas em entradas, saídas e pets hospedados no dia. */
export function summarizeStays(reservations: Reservation[], today: string): TodayStays {
  const confirmed = reservations.filter(({ status }) => status === 'CONFIRMED');
  const hosted = confirmed.filter(({ checkIn, checkOut }) => checkIn <= today && today < checkOut);
  return {
    checkIns: confirmed.filter(({ checkIn }) => checkIn === today),
    checkOuts: confirmed.filter(({ checkOut }) => checkOut === today),
    hostedPets: hosted.reduce((total, { pets }) => total + pets.length, 0),
  };
}
