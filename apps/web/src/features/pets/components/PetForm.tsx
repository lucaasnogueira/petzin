import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import type { Pet } from '@/api/types';
import { Button } from '@/components/ui/Button';
import { ErrorAlert } from '@/components/ui/ErrorAlert';
import { Form, FormActions, FormRow } from '@/components/ui/Form';
import { LabelOptions } from '@/components/ui/LabelOptions';
import { SelectField } from '@/components/ui/SelectField';
import { TextAreaField } from '@/components/ui/TextAreaField';
import { TextField } from '@/components/ui/TextField';
import { useToast } from '@/components/ui/toast-context';
import { OwnerPicker } from '@/features/owners/components/OwnerPicker';
import { hotelToday } from '@/lib/dates';
import { applyApiFieldErrors } from '@/lib/form-errors';
import { speciesLabels } from '@/lib/labels';
import { petSchema, type PetFormValues } from '../pet.schema';
import { useSavePet } from '../queries';

interface PetFormProps {
  /** Ausente no cadastro; presente na edição. */
  pet?: Pet;
  /** Quando informado, o tutor fica fixo (cadastro a partir da página do tutor). */
  ownerId?: number;
  onSaved: (pet: Pet) => void;
}

export function PetForm({ pet, ownerId, onSaved }: PetFormProps) {
  const notify = useToast();
  const save = useSavePet(pet?.id);
  const fixedOwnerId = pet?.owner.id ?? ownerId;
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<PetFormValues>({
    resolver: zodResolver(petSchema),
    defaultValues: {
      ownerId: fixedOwnerId,
      name: pet?.name ?? '',
      species: pet?.species ?? 'DOG',
      breed: pet?.breed ?? '',
      birthDate: pet?.birthDate ?? '',
      notes: pet?.notes ?? '',
    },
  });

  const hasFieldErrors = Object.keys(errors).length > 0;

  const onSubmit = handleSubmit((values) =>
    save.mutate(
      {
        ...values,
        breed: values.breed || null,
        birthDate: values.birthDate || null,
        notes: values.notes || null,
      },
      {
        onSuccess: (saved) => {
          notify(pet ? 'Pet atualizado.' : 'Pet cadastrado.');
          onSaved(saved);
        },
        onError: (error) =>
          applyApiFieldErrors(error, setError, ['name', 'species', 'breed', 'birthDate', 'notes']),
      },
    ),
  );

  return (
    <Form onSubmit={onSubmit}>
      {!fixedOwnerId && (
        <Controller
          control={control}
          name="ownerId"
          render={({ field }) => (
            <OwnerPicker
              value={field.value}
              onChange={field.onChange}
              error={errors.ownerId?.message}
            />
          )}
        />
      )}
      <FormRow>
        <TextField label="Nome" required {...register('name')} error={errors.name?.message} />
        <SelectField
          label="Espécie"
          required
          {...register('species')}
          error={errors.species?.message}
        >
          <LabelOptions labels={speciesLabels} />
        </SelectField>
      </FormRow>
      <FormRow>
        <TextField label="Raça" {...register('breed')} error={errors.breed?.message} />
        <TextField
          label="Nascimento"
          type="date"
          max={hotelToday()}
          {...register('birthDate')}
          error={errors.birthDate?.message}
        />
      </FormRow>
      <TextAreaField
        label="Observações"
        placeholder="Temperamento, cuidados especiais..."
        {...register('notes')}
        error={errors.notes?.message}
      />
      {!hasFieldErrors && <ErrorAlert error={save.error} />}
      <FormActions>
        <Button type="submit" loading={save.isPending}>
          {pet ? 'Salvar alterações' : 'Cadastrar pet'}
        </Button>
      </FormActions>
    </Form>
  );
}
