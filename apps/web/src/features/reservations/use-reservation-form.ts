import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import type { Reservation } from '@/api/types';
import { useToast } from '@/components/ui/toast-context';
import { addDays, hotelToday } from '@/lib/dates';
import { applyApiFieldErrors } from '@/lib/form-errors';
import { useOwnerPets } from '../pets/queries';
import { canShareKennel } from './kennel-sharing';
import { useAvailability, useCreateReservation } from './queries';
import {
  reservationSchema,
  toReservationInput,
  type ReservationFormValues,
} from './reservation.schema';

export interface ReservationFormOptions {
  initialOwnerId?: number;
  initialPetId?: number;
  onCreated: (reservation: Reservation) => void;
}

/** Estado e regras da tela de nova reserva; os componentes só desenham. */
export function useReservationForm({
  initialOwnerId,
  initialPetId,
  onCreated,
}: ReservationFormOptions) {
  const notify = useToast();
  const create = useCreateReservation();
  const today = hotelToday();

  const form = useForm<ReservationFormValues>({
    resolver: zodResolver(reservationSchema),
    defaultValues: {
      ownerId: initialOwnerId,
      petIds: initialPetId ? [initialPetId] : [],
      checkIn: today,
      checkOut: addDays(today, 1),
      kennelId: '',
      notes: '',
    },
  });
  const { control, setValue, setError } = form;
  const [ownerId, petIds, checkIn, checkOut, kennelId] = useWatch({
    control,
    name: ['ownerId', 'petIds', 'checkIn', 'checkOut', 'kennelId'],
  });

  const pets = useOwnerPets(ownerId);
  const availability = useAvailability(checkIn, checkOut);

  // Ao mudar as datas, o canil escolhido pode deixar de estar livre: volta para automático.
  const freeKennels = availability.data?.availableKennels;
  useEffect(() => {
    const isStillFree = freeKennels?.some(({ id }) => String(id) === kennelId) ?? true;
    if (kennelId && !isStillFree) setValue('kennelId', '');
  }, [freeKennels, kennelId, setValue]);

  const selectedPets = (pets.data ?? []).filter(({ id }) => petIds.includes(id));
  const sharingAllowed = canShareKennel(selectedPets);

  /** Trocar o tutor invalida os pets escolhidos: só pets da mesma família dividem canil. */
  const changeOwner = (id: number | undefined) => {
    // O valor fica indefinido até o usuário escolher; o schema exige a escolha ao enviar.
    setValue('ownerId', id as number, { shouldValidate: form.formState.isSubmitted });
    setValue('petIds', []);
  };

  const onSubmit = form.handleSubmit((values) =>
    create.mutate(toReservationInput(values), {
      onSuccess: (reservation) => {
        notify(`Reserva #${reservation.id} confirmada no canil ${reservation.kennel.number}.`);
        onCreated(reservation);
      },
      onError: (error) =>
        applyApiFieldErrors(error, setError, [
          'ownerId',
          'petIds',
          'checkIn',
          'checkOut',
          'kennelId',
          'notes',
        ]),
    }),
  );

  return {
    form,
    today,
    ownerId,
    checkIn,
    pets,
    availability,
    changeOwner,
    sharingAllowed,
    onSubmit,
    error: create.error,
    isSubmitting: create.isPending,
    canSubmit: sharingAllowed && availability.data?.available !== false,
  };
}

export type ReservationFormState = ReturnType<typeof useReservationForm>;
