import { Controller } from 'react-hook-form';
import { Alert } from '@/components/ui/Alert';
import { FieldGroup } from '@/components/ui/FieldGroup';
import { OwnerPicker } from '@/features/owners/components/OwnerPicker';
import { Section } from '@/components/ui/Section';
import type { ReservationFormState } from '../use-reservation-form';
import { PetSelector } from './PetSelector';

export function GuestsSection({ state }: { state: ReservationFormState }) {
  const { form, ownerId, pets, changeOwner, addPet, sharingAllowed } = state;
  const { errors } = form.formState;

  return (
    <Section title="Quem vem?">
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
              onPetCreated={addPet}
            />
          </FieldGroup>
        )}
      />
      {!sharingAllowed && (
        <Alert tone="warning">
          Só cachorros podem dividir o canil. Faça uma reserva para cada animal.
        </Alert>
      )}
    </Section>
  );
}
