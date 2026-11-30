import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useRef } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import type { CalendarDate, Pet, Reservation } from '@/api/types';
import { useToast } from '@/components/ui/toast-context';
import { addDays, daysBetween, hotelToday } from '@/lib/dates';
import { applyApiFieldErrors } from '@/lib/form-errors';
import { useOwner } from '../owners/queries';
import { useOwnerPets } from '../pets/queries';
import { canShareKennel, MAX_PETS_PER_KENNEL } from './kennel-sharing';
import { useAvailability, useCreateReservation } from './queries';
import {
  reservationSchema,
  toReservationInput,
  type ReservationFormValues,
} from './reservation.schema';

export interface ReservationFormOptions {
  initialOwnerId?: number;
  initialPetIds?: number[];
  initialCheckIn?: CalendarDate;
  initialKennelId?: number;
  onCreated: (reservation: Reservation) => void;
  /** Quando informado, oferece confirmar e continuar para outra reserva do mesmo tutor. */
  onCreatedToAddAnother?: (reservation: Reservation) => void;
}

/** Estado e regras da tela de nova reserva; os componentes só desenham. */
export function useReservationForm({
  initialOwnerId,
  initialPetIds = [],
  initialCheckIn,
  initialKennelId,
  onCreated,
  onCreatedToAddAnother,
}: ReservationFormOptions) {
  const notify = useToast();
  const create = useCreateReservation();
  const today = hotelToday();
  const firstCheckIn = initialCheckIn ?? today;

  const form = useForm<ReservationFormValues>({
    resolver: zodResolver(reservationSchema),
    defaultValues: {
      ownerId: initialOwnerId,
      petIds: initialPetIds,
      checkIn: firstCheckIn,
      checkOut: addDays(firstCheckIn, 1),
      kennelId: initialKennelId ? String(initialKennelId) : '',
      notes: '',
    },
  });
  const { control, getValues, reset, setValue, setError } = form;
  const [ownerId, petIds, checkIn, checkOut, kennelId] = useWatch({
    control,
    name: ['ownerId', 'petIds', 'checkIn', 'checkOut', 'kennelId'],
  });

  const owner = useOwner(ownerId);
  const pets = useOwnerPets(ownerId);
  const availability = useAvailability(checkIn, checkOut);

  // Ao mudar as datas, o canil escolhido pode deixar de estar livre: volta para automático.
  const freeKennels = availability.data?.availableKennels;
  useEffect(() => {
    const isStillFree = freeKennels?.some(({ id }) => String(id) === kennelId) ?? true;
    if (kennelId && !isStillFree) setValue('kennelId', '');
  }, [freeKennels, kennelId, setValue]);

  // Tutor de um pet só: não há o que escolher.
  const awaitingPets = useRef(false);
  const ownerPets = pets.data;
  useEffect(() => {
    if (!awaitingPets.current || !ownerPets) return;
    awaitingPets.current = false;
    if (ownerPets.length === 1) setValue('petIds', [ownerPets[0].id]);
  }, [ownerPets, setValue]);

  const selectedPets = (pets.data ?? []).filter(({ id }) => petIds.includes(id));
  const sharingAllowed = canShareKennel(selectedPets);

  /** Trocar o tutor invalida os pets escolhidos: só pets da mesma família dividem canil. */
  const changeOwner = (id: number | undefined) => {
    // O valor fica indefinido até o usuário escolher; o schema exige a escolha ao enviar.
    setValue('ownerId', id as number, { shouldValidate: form.formState.isSubmitted });
    setValue('petIds', []);
    awaitingPets.current = id !== undefined;
  };

  const changePeriod = (from: CalendarDate, to: CalendarDate) => {
    const shouldValidate = form.formState.isSubmitted;
    setValue('checkIn', from, { shouldValidate });
    setValue('checkOut', to, { shouldValidate });
  };

  /** Entrada digitada depois da saída: empurra a saída em vez de só acusar erro. */
  const keepPeriodValid = () => {
    const [from, to] = getValues(['checkIn', 'checkOut']);
    if (from && from >= to) changePeriod(from, addDays(from, 1));
  };

  const chooseKennel = (id: string) => setValue('kennelId', id);

  const addNote = (note: string) => {
    const current = getValues('notes').trim();
    if (current.includes(note)) return;
    setValue('notes', current ? `${current}\n${note}` : note);
  };

  /** Pet recém-criado já entra na reserva, se ainda couber. */
  const addPet = (pet: Pet) => {
    const current = getValues('petIds');
    if (current.length < MAX_PETS_PER_KENNEL) setValue('petIds', [...current, pet.id]);
  };

  const submit = (onSuccess: (reservation: Reservation) => void) =>
    form.handleSubmit((values) =>
      create.mutate(toReservationInput(values), {
        onSuccess: (reservation) => {
          notify(`Reserva #${reservation.id} confirmada no canil ${reservation.kennel.number}.`);
          onSuccess(reservation);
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

  /** Mesmo tutor e período: falta só escolher os outros pets. */
  const addAnother = (reservation: Reservation) => {
    reset({ ...getValues(), petIds: [], kennelId: '', notes: '' });
    onCreatedToAddAnother?.(reservation);
  };

  return {
    form,
    today,
    ownerId,
    owner: owner.data,
    selectedPets,
    checkIn,
    checkOut,
    nights: Math.max(daysBetween(checkIn, checkOut) || 1, 1),
    kennelId,
    pets,
    availability,
    changeOwner,
    changePeriod,
    keepPeriodValid,
    chooseKennel,
    addNote,
    addPet,
    sharingAllowed,
    onSubmit: submit(onCreated),
    onSubmitAndAddAnother: onCreatedToAddAnother && submit(addAnother),
    error: create.error,
    isSubmitting: create.isPending,
    canSubmit: sharingAllowed && availability.data?.available !== false,
  };
}

export type ReservationFormState = ReturnType<typeof useReservationForm>;
