import { TextField } from '@/components/ui/TextField';
import { addDays } from '@/lib/dates';
import { Section } from '@/components/ui/Section';
import type { ReservationFormState } from '../use-reservation-form';
import { NightStepper } from './NightStepper';
import { StayCalendar } from './StayCalendar';
import './StaySection.css';

export function StaySection({ state }: { state: ReservationFormState }) {
  const { form, today, checkIn, checkOut, nights, changePeriod, keepPeriodValid } = state;
  const { errors } = form.formState;

  return (
    <Section title="Quando?">
      <div className="stay-fields">
        <TextField
          label="Entrada"
          type="date"
          required
          min={today}
          {...form.register('checkIn', { onChange: keepPeriodValid })}
          error={errors.checkIn?.message}
        />
        <TextField
          label="Saída"
          type="date"
          required
          min={checkIn || today}
          {...form.register('checkOut')}
          error={errors.checkOut?.message}
        />
        <div className="field">
          <span className="field__label">Duração</span>
          <NightStepper
            nights={nights}
            onChange={(value) => changePeriod(checkIn, addDays(checkIn, value))}
          />
        </div>
      </div>
      <StayCalendar today={today} checkIn={checkIn} checkOut={checkOut} onChange={changePeriod} />
    </Section>
  );
}
