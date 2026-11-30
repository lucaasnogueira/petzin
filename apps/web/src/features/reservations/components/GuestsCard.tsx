import { Controller } from 'react-hook-form';
import { Alert } from '@/components/ui/Alert';
import { Card } from '@/components/ui/Card';
import { FieldGroup } from '@/components/ui/FieldGroup';
import { FormStack } from '@/components/ui/Form';
import { TextAreaField } from '@/components/ui/TextAreaField';
import { OwnerPicker } from '@/features/owners/components/OwnerPicker';
import type { ReservationFormState } from '../use-reservation-form';
import { PetSelector } from './PetSelector';

export function GuestsCard({ state }: { state: ReservationFormState }) {
  const { form, ownerId, pets, changeOwner, sharingAllowed } = state;
  const { errors } = form.formState;

  return (
    <Card title="Quem fica hospedado">
      <FormStack>
        <OwnerPicker value={ownerId} onChange={changeOwner} error={errors.ownerId?.message} />
        <Controller
          control={form.control}
          name="petIds"
          render={({ field }) => (
            <FieldGroup label="Pets no canil" error={errors.petIds?.message}>
              <PetSelector
                ownerId={ownerId}
                query={pets}
                value={field.value}
                onChange={field.onChange}
              />
            </FieldGroup>
          )}
        />
        {!sharingAllowed && (
          <Alert tone="warning">
            Só cachorros podem dividir o canil. Faça uma reserva para cada animal.
          </Alert>
        )}
        <TextAreaField
          label="Observações"
          placeholder="Ração própria, horários de remédio..."
          {...form.register('notes')}
          error={errors.notes?.message}
        />
      </FormStack>
    </Card>
  );
}
