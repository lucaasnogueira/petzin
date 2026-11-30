import { useEffect, useRef } from 'react';
import { Button } from '@/components/ui/Button';
import { formatMoney, pluralize } from '@/lib/format';
import { useReservationForm, type ReservationFormOptions } from '../use-reservation-form';
import { GuestsSection } from './GuestsSection';
import { KennelSection } from './KennelSection';
import { NotesSection } from './NotesSection';
import './ReservationForm.css';
import { ReservationTicket } from './ReservationTicket';
import { StaySection } from './StaySection';

/** Fluxo à esquerda, cartão de hospedagem à direita se preenchendo ao vivo. */
export function ReservationForm(options: ReservationFormOptions) {
  const state = useReservationForm(options);
  const formRef = useRef<HTMLFormElement>(null);
  const { submitCount, isValid } = state.form.formState;
  const quote = state.availability.data;

  // Calendário e cartões não recebem foco automático do RHF: leva até o primeiro erro.
  useEffect(() => {
    if (submitCount === 0 || isValid) return;
    formRef.current?.querySelector('.field__error')?.scrollIntoView?.({
      block: 'center',
      behavior: 'smooth',
    });
  }, [submitCount, isValid]);

  return (
    <form
      ref={formRef}
      noValidate
      className="booking"
      onSubmit={(event) => void state.onSubmit(event)}
    >
      <div className="booking__layout">
        <div className="booking__flow">
          <GuestsSection state={state} />
          <StaySection state={state} />
          <KennelSection state={state} />
          <NotesSection state={state} />
        </div>
        <aside className="booking__aside" aria-label="Resumo da reserva">
          <ReservationTicket state={state} />
        </aside>
      </div>
      <div className="booking__bar">
        <span className="muted small">
          <strong>{quote ? formatMoney(quote.estimatedTotal) : '—'}</strong>
          {quote && pluralize(quote.nights, 'diária', 'diárias')}
        </span>
        <Button type="submit" loading={state.isSubmitting} disabled={!state.canSubmit}>
          Confirmar
        </Button>
      </div>
    </form>
  );
}
