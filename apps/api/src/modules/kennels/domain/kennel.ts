/** Unidade física de hospedagem. Um canil inativo não recebe novas reservas. */
export interface Kennel {
  id: number;
  number: number;
  active: boolean;
}

export interface KennelOccupancy extends Kennel {
  /** Reserva que ocupa o canil hoje, se houver. */
  currentReservationId: number | null;
  occupiedToday: boolean;
}
