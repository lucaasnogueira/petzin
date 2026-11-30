import { Moon, PawPrint, Sparkles } from 'lucide-react';
import { KennelDoor } from '@/components/domain/KennelDoor';
import { SpeciesIcon } from '@/components/domain/SpeciesIcon';
import { Button } from '@/components/ui/Button';
import { ErrorAlert } from '@/components/ui/ErrorAlert';
import { formatDayShortMonth, formatWeekday, joinNames, pluralize } from '@/lib/format';
import type { ReservationFormState } from '../use-reservation-form';
import { AvailabilityQuote } from './AvailabilityQuote';
import './ReservationTicket.css';

/** Cartão de hospedagem: a reserva como ela vai ficar, preenchida a cada escolha. */
export function ReservationTicket({ state }: { state: ReservationFormState }) {
  const { owner, selectedPets, checkIn, checkOut, nights, kennelId, availability } = state;
  const { error, isSubmitting, canSubmit, onSubmitAndAddAnother } = state;
  const names = joinNames(selectedPets);
  const kennel = availability.data?.availableKennels.find(({ id }) => String(id) === kennelId);

  return (
    <div className="ticket">
      <div className="ticket__guests">
        <PawPrint className="ticket__paw" aria-hidden />
        <div className="ticket__avatars">
          {selectedPets.length === 0 ? (
            <span className="ticket__vacant">
              <PawPrint aria-hidden />
            </span>
          ) : (
            selectedPets.map((pet) => <SpeciesIcon key={pet.id} species={pet.species} size="lg" />)
          )}
        </div>
        <div key={names} className="ticket__stamp">
          <p className="ticket__name">{names || 'Quem vem se hospedar?'}</p>
          <p className="muted">{owner ? `Tutor: ${owner.name}` : 'Comece pelo tutor'}</p>
        </div>
      </div>

      <div className="ticket__dates">
        <div key={checkIn} className="ticket__date ticket__stamp">
          <span className="ticket__label">Entra {checkIn && formatWeekday(checkIn)}</span>
          <strong>{checkIn ? formatDayShortMonth(checkIn) : '—'}</strong>
        </div>
        <div className="ticket__path">
          <span className="with-icon">
            <Moon size={14} aria-hidden /> {nights}
          </span>
        </div>
        <div key={checkOut} className="ticket__date ticket__stamp">
          <span className="ticket__label">Sai {checkOut && formatWeekday(checkOut)}</span>
          <strong>{checkOut ? formatDayShortMonth(checkOut) : '—'}</strong>
        </div>
      </div>

      <div key={kennelId} className="ticket__kennel ticket__stamp">
        {kennel ? <KennelDoor number={kennel.number} /> : <Sparkles size={28} aria-hidden />}
        <span>
          <strong>{kennel ? 'Canil escolhido' : 'Canil automático'}</strong>
          <span className="ticket__label">
            {selectedPets.length > 1
              ? `${pluralize(selectedPets.length, 'pet', 'pets')} no mesmo canil`
              : 'Um canil por reserva'}
          </span>
        </span>
      </div>

      <div className="ticket__stub">
        <AvailabilityQuote availability={availability} />
        <ErrorAlert error={error} title="Reserva não confirmada" />
        <div className="ticket__actions">
          <div className="ticket__confirm">
            <Button type="submit" variant="accent" loading={isSubmitting} disabled={!canSubmit}>
              Confirmar reserva
            </Button>
          </div>
          {onSubmitAndAddAnother && (
            <Button
              variant="ghost"
              disabled={isSubmitting || !canSubmit}
              onClick={() => void onSubmitAndAddAnother()}
            >
              Confirmar e criar outra
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
