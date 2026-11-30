import { useReservationForm, type ReservationFormOptions } from '../use-reservation-form';
import { GuestsCard } from './GuestsCard';
import { StayCard } from './StayCard';

export function ReservationForm(options: ReservationFormOptions) {
  const state = useReservationForm(options);
  return (
    <form noValidate className="grid grid--form" onSubmit={(event) => void state.onSubmit(event)}>
      <GuestsCard state={state} />
      <StayCard state={state} />
    </form>
  );
}
