import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ErrorAlert } from '@/components/ui/ErrorAlert';
import { FormActions, FormRow, FormStack } from '@/components/ui/Form';
import { SelectField } from '@/components/ui/SelectField';
import { TextField } from '@/components/ui/TextField';
import type { ReservationFormState } from '../use-reservation-form';
import { AvailabilityQuote } from './AvailabilityQuote';

export function StayCard({ state }: { state: ReservationFormState }) {
  const { form, today, checkIn, availability, error, isSubmitting, canSubmit } = state;
  const { errors } = form.formState;

  return (
    <Card title="Período e canil">
      <FormStack>
        <FormRow>
          <TextField
            label="Entrada"
            type="date"
            required
            min={today}
            {...form.register('checkIn')}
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
        </FormRow>
        <AvailabilityQuote availability={availability} />
        <SelectField
          label="Canil"
          hint="Deixe em automático para o sistema escolher o primeiro canil livre."
          {...form.register('kennelId')}
          error={errors.kennelId?.message}
        >
          <option value="">Automático</option>
          {availability.data?.availableKennels.map(({ id, number }) => (
            <option key={id} value={id}>
              Canil {number}
            </option>
          ))}
        </SelectField>
        <ErrorAlert error={error} title="Reserva não confirmada" />
        <FormActions>
          <Button type="submit" loading={isSubmitting} disabled={!canSubmit}>
            Confirmar reserva
          </Button>
        </FormActions>
      </FormStack>
    </Card>
  );
}
