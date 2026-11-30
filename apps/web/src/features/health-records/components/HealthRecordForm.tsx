import { zodResolver } from '@hookform/resolvers/zod';
import { HeartPulse } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/Button';
import { ErrorAlert } from '@/components/ui/ErrorAlert';
import { Form } from '@/components/ui/Form';
import { LabelOptions } from '@/components/ui/LabelOptions';
import { SelectField } from '@/components/ui/SelectField';
import { TextField } from '@/components/ui/TextField';
import { useToast } from '@/components/ui/toast-context';
import { hotelToday } from '@/lib/dates';
import { applyApiFieldErrors } from '@/lib/form-errors';
import { healthRecordLabels } from '@/lib/labels';
import { healthRecordSchema, type HealthRecordFormValues } from '../health-record.schema';
import { useCreateHealthRecord } from '../queries';

export function HealthRecordForm({ petId }: { petId: number }) {
  const notify = useToast();
  const create = useCreateHealthRecord(petId);
  const today = hotelToday();
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<HealthRecordFormValues>({
    resolver: zodResolver(healthRecordSchema),
    defaultValues: { type: 'VACCINE', description: '', recordedAt: today },
  });

  const hasFieldErrors = Object.keys(errors).length > 0;

  const onSubmit = handleSubmit((values) =>
    create.mutate(values, {
      onSuccess: () => {
        notify('Registro adicionado.');
        reset({ type: values.type, description: '', recordedAt: today });
      },
      onError: (error) =>
        applyApiFieldErrors(error, setError, ['type', 'description', 'recordedAt']),
    }),
  );

  return (
    <>
      <Form onSubmit={onSubmit} layout="inline">
        <SelectField label="Tipo" {...register('type')} error={errors.type?.message}>
          <LabelOptions labels={healthRecordLabels} />
        </SelectField>
        <TextField
          label="Descrição"
          placeholder="Ex.: V10 — reforço anual"
          {...register('description')}
          error={errors.description?.message}
        />
        <TextField
          label="Data"
          type="date"
          max={today}
          {...register('recordedAt')}
          error={errors.recordedAt?.message}
        />
        <Button
          type="submit"
          loading={create.isPending}
          icon={<HeartPulse size={16} aria-hidden />}
        >
          Registrar
        </Button>
      </Form>
      {!hasFieldErrors && <ErrorAlert error={create.error} />}
    </>
  );
}
