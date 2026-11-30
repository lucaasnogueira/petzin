import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import type { OwnerDetail } from '@/api/types';
import { Button } from '@/components/ui/Button';
import { ErrorAlert } from '@/components/ui/ErrorAlert';
import { Form, FormActions, FormRow } from '@/components/ui/Form';
import { TextField } from '@/components/ui/TextField';
import { useToast } from '@/components/ui/toast-context';
import { applyApiFieldErrors } from '@/lib/form-errors';
import { formatPhone } from '@/lib/format';
import { ownerSchema, type OwnerFormInput, type OwnerFormOutput } from '../owner.schema';
import { useSaveOwner } from '../queries';

interface OwnerFormProps {
  /** Ausente no cadastro; presente na edição. */
  owner?: OwnerDetail;
  onSaved: (owner: OwnerDetail) => void;
}

export function OwnerForm({ owner, onSaved }: OwnerFormProps) {
  const notify = useToast();
  const save = useSaveOwner(owner?.id);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<OwnerFormInput, unknown, OwnerFormOutput>({
    resolver: zodResolver(ownerSchema),
    defaultValues: {
      name: owner?.name ?? '',
      phone: owner ? formatPhone(owner.phone) : '',
      email: owner?.email ?? '',
    },
  });

  const hasFieldErrors = Object.keys(errors).length > 0;

  const onSubmit = handleSubmit((values) =>
    save.mutate(
      { ...values, email: values.email || null },
      {
        onSuccess: (saved) => {
          notify(owner ? 'Tutor atualizado.' : 'Tutor cadastrado.');
          onSaved(saved);
        },
        onError: (error) => applyApiFieldErrors(error, setError, ['name', 'phone', 'email']),
      },
    ),
  );

  return (
    <Form onSubmit={onSubmit}>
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
      {!hasFieldErrors && <ErrorAlert error={save.error} />}
      <FormActions>
        <Button type="submit" loading={save.isPending}>
          {owner ? 'Salvar alterações' : 'Cadastrar tutor'}
        </Button>
      </FormActions>
    </Form>
  );
}
