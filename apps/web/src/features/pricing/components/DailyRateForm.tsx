import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/Button';
import { ErrorAlert } from '@/components/ui/ErrorAlert';
import { Form } from '@/components/ui/Form';
import { TextField } from '@/components/ui/TextField';
import { useToast } from '@/components/ui/toast-context';
import { addDays, hotelToday } from '@/lib/dates';
import {
  dailyRateSchema,
  type DailyRateFormInput,
  type DailyRateFormOutput,
} from '../daily-rate.schema';
import { useScheduleDailyRate } from '../queries';

export function DailyRateForm() {
  const notify = useToast();
  const schedule = useScheduleDailyRate();
  const today = hotelToday();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<DailyRateFormInput, unknown, DailyRateFormOutput>({
    resolver: zodResolver(dailyRateSchema),
    defaultValues: { amount: '', validFrom: addDays(today, 1) },
  });

  const onSubmit = handleSubmit((values) =>
    schedule.mutate(values, {
      onSuccess: () => {
        notify('Novo valor de diária agendado.');
        reset();
      },
    }),
  );

  return (
    <>
      <Form onSubmit={onSubmit} layout="inline">
        <TextField
          label="Valor (R$)"
          inputMode="decimal"
          placeholder="90,00"
          {...register('amount')}
          error={errors.amount?.message}
        />
        <TextField
          label="Vigência a partir de"
          type="date"
          min={today}
          {...register('validFrom')}
          error={errors.validFrom?.message}
        />
        <Button type="submit" loading={schedule.isPending}>
          Agendar
        </Button>
      </Form>
      <ErrorAlert error={schedule.error} />
    </>
  );
}
