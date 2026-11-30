import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm, useWatch } from 'react-hook-form';
import type { Pet } from '@/api/types';
import { SpeciesSelect } from '@/components/domain/SpeciesSelect';
import { Button } from '@/components/ui/Button';
import { ErrorAlert } from '@/components/ui/ErrorAlert';
import { FieldShell } from '@/components/ui/FieldShell';
import { Form, FormActions, FormRow } from '@/components/ui/Form';
import { TextAreaField } from '@/components/ui/TextAreaField';
import { TextField } from '@/components/ui/TextField';
import { useToast } from '@/components/ui/toast-context';
import { BreedField } from '@/features/breeds/components/BreedField';
import { OwnerPicker } from '@/features/owners/components/OwnerPicker';
import { hotelToday } from '@/lib/dates';
import { applyApiFieldErrors } from '@/lib/form-errors';
import { petSchema, type PetFormValues } from '../pet.schema';
import { useSavePet } from '../queries';

interface PetFormProps {
  /** Ausente no cadastro; presente na edição. */
  pet?: Pet;
  /** Quando informado, o tutor fica fixo (cadastro a partir da página do tutor). */
  ownerId?: number;
  initialName?: string;
  onSaved: (pet: Pet) => void;
  /** Quando informado, oferece salvar e continuar no formulário para o próximo pet. */
  onSavedToAddAnother?: (pet: Pet) => void;
}

export function PetForm({ pet, ownerId, initialName, onSaved, onSavedToAddAnother }: PetFormProps) {
  const notify = useToast();
  const save = useSavePet(pet?.id);
  const fixedOwnerId = pet?.owner.id ?? ownerId;
  const {
    register,
    control,
    handleSubmit,
    setError,
    reset,
    setFocus,
    setValue,
    formState: { errors },
  } = useForm<PetFormValues>({
    resolver: zodResolver(petSchema),
    defaultValues: {
      ownerId: fixedOwnerId,
      name: pet?.name ?? initialName ?? '',
      species: pet?.species ?? 'DOG',
      breed: pet?.breed ?? '',
      birthDate: pet?.birthDate ?? '',
      notes: pet?.notes ?? '',
    },
  });

  const species = useWatch({ control, name: 'species' });
  const hasFieldErrors = Object.keys(errors).length > 0;

  const submit = (onSuccess: (pet: Pet) => void) =>
    handleSubmit((values) =>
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
            onSuccess(saved);
          },
          onError: (error) =>
            applyApiFieldErrors(error, setError, [
              'name',
              'species',
              'breed',
              'birthDate',
              'notes',
            ]),
        },
      ),
    );

  /** Mesmo tutor e espécie, campos do pet em branco. */
  const addAnother = (saved: Pet) => {
    reset({
      ownerId: saved.owner.id,
      name: '',
      species: saved.species,
      breed: '',
      birthDate: '',
      notes: '',
    });
    setFocus('name');
    onSavedToAddAnother?.(saved);
  };

  return (
    <Form onSubmit={submit(onSaved)}>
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
        <Controller
          control={control}
          name="species"
          render={({ field }) => (
            <FieldShell label="Espécie" required error={errors.species?.message}>
              {(props) => (
                <SpeciesSelect
                  {...props}
                  value={field.value}
                  onChange={(next) => {
                    field.onChange(next);
                    // A raça é da espécie anterior.
                    setValue('breed', '');
                  }}
                />
              )}
            </FieldShell>
          )}
        />
      </FormRow>
      <FormRow>
        <Controller
          control={control}
          name="breed"
          render={({ field }) => (
            <BreedField
              species={species}
              value={field.value}
              onChange={field.onChange}
              error={errors.breed?.message}
            />
          )}
        />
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
        {onSavedToAddAnother && (
          <Button
            variant="secondary"
            disabled={save.isPending}
            onClick={() => void submit(addAnother)()}
          >
            Salvar e adicionar outro
          </Button>
        )}
        <Button type="submit" loading={save.isPending}>
          {pet ? 'Salvar alterações' : 'Cadastrar pet'}
        </Button>
      </FormActions>
    </Form>
  );
}
