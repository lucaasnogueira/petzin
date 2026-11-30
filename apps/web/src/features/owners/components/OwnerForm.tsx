import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import type { Owner, OwnerDetail } from '@/api/types';
import { Button } from '@/components/ui/Button';
import { ErrorAlert } from '@/components/ui/ErrorAlert';
import { Form, FormActions, FormRow } from '@/components/ui/Form';
import { TextField } from '@/components/ui/TextField';
import { useToast } from '@/components/ui/toast-context';
import { applyApiFieldErrors } from '@/lib/form-errors';
import { formatPhone } from '@/lib/format';
import {
  emptyFamilyPet,
  familySchema,
  type FamilyFormInput,
  type FamilyFormOutput,
} from '../family.schema';
import { PetsNotSavedError, useSaveFamily } from '../use-save-family';
import { FamilyPets } from './FamilyPets';

interface OwnerFormProps {
  /** Ausente no cadastro; presente na edição. */
  owner?: Owner;
  initialName?: string;
  onSaved: (owner: OwnerDetail) => void;
  /** Quando informado, oferece cadastrar e já seguir para a reserva. */
  onSavedToReserve?: (owner: OwnerDetail) => void;
}

export function OwnerForm({ owner, initialName, onSaved, onSavedToReserve }: OwnerFormProps) {
  const notify = useToast();
  const save = useSaveFamily(owner?.id);
  const form = useForm<FamilyFormInput, unknown, FamilyFormOutput>({
    resolver: zodResolver(familySchema),
    defaultValues: {
      name: owner?.name ?? initialName ?? '',
      phone: owner ? formatPhone(owner.phone) : '',
      email: owner?.email ?? '',
      pets: owner ? [] : [emptyFamilyPet],
    },
  });
  const {
    register,
    handleSubmit,
    setError,
    setValue,
    formState: { errors },
  } = form;

  const hasFieldErrors = Object.keys(errors).length > 0;

  const submit = (onSuccess: (owner: OwnerDetail) => void) =>
    handleSubmit(({ pets, ...values }) =>
      save.mutate(
        { owner: { ...values, email: values.email || null }, pets },
        {
          onSuccess: (saved) => {
            notify(owner ? 'Tutor atualizado.' : 'Tutor cadastrado.');
            onSuccess(saved);
          },
          onError: (error) => {
            if (error instanceof PetsNotSavedError) setValue('pets', error.pending);
            else applyApiFieldErrors(error, setError, ['name', 'phone', 'email']);
          },
        },
      ),
    );

  return (
    <Form onSubmit={submit(onSaved)}>
      <TextField
        label="Nome"
        required
        autoFocus
        {...register('name')}
        error={errors.name?.message}
      />
      <FormRow>
        <TextField
          label="Telefone"
          required
          inputMode="tel"
          placeholder="(92) 99999-9999"
          {...register('phone')}
          error={errors.phone?.message}
        />
        <TextField
          label="E-mail"
          type="email"
          {...register('email')}
          error={errors.email?.message}
        />
      </FormRow>
      {!owner && <FamilyPets form={form} />}
      {!hasFieldErrors && <ErrorAlert error={save.error} />}
      <FormActions>
        {onSavedToReserve && (
          <Button
            variant="secondary"
            disabled={save.isPending}
            onClick={() => void submit(onSavedToReserve)()}
          >
            Cadastrar e reservar
          </Button>
        )}
        <Button type="submit" loading={save.isPending}>
          {owner ? 'Salvar alterações' : 'Cadastrar tutor'}
        </Button>
      </FormActions>
    </Form>
  );
}
