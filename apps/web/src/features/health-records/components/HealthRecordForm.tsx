import { zodResolver } from '@hookform/resolvers/zod';
import { Plus } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/Button';
import { ErrorAlert } from '@/components/ui/ErrorAlert';
import { TextField } from '@/components/ui/TextField';
import { useToast } from '@/components/ui/toast-context';
import { hotelToday } from '@/lib/dates';
import { applyApiFieldErrors } from '@/lib/form-errors';
import { healthRecordSchema, type HealthRecordFormValues } from '../health-record.schema';
import { useCreateHealthRecord } from '../queries';
import './HealthRecordForm.css';
import { HealthTypePicker } from './HealthTypePicker';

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
      <form noValidate className="health-form" onSubmit={(event) => void onSubmit(event)}>
        <HealthTypePicker registration={register('type')} />
        <div className="health-form__row">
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
          <Button type="submit" loading={create.isPending} icon={<Plus size={17} aria-hidden />}>
            Registrar
          </Button>
        </div>
      </form>
      {!hasFieldErrors && <ErrorAlert error={create.error} />}
    </>
  );
}
