import { z } from 'zod';
import type { ReservationInput } from '@/api/types';
import { hotelToday } from '@/lib/dates';

const MAX_PETS_PER_KENNEL = 2;

export const reservationSchema = z
  .object({
    ownerId: z.number({
      required_error: 'Selecione o tutor',
      invalid_type_error: 'Selecione o tutor',
    }),
    petIds: z
      .array(z.number())
      .min(1, 'Selecione ao menos 1 pet')
      .max(MAX_PETS_PER_KENNEL, `Um canil comporta no máximo ${MAX_PETS_PER_KENNEL} pets`),
    checkIn: z
      .string()
      .min(1, 'Informe a entrada')
      .refine((value) => !value || value >= hotelToday(), 'A entrada não pode ser no passado'),
    checkOut: z.string().min(1, 'Informe a saída'),
    /** Vazio = o sistema escolhe o canil. */
    kennelId: z.string(),
    notes: z.string().trim().max(500, 'Use no máximo 500 caracteres'),
  })
  .refine(({ checkIn, checkOut }) => !checkIn || !checkOut || checkOut > checkIn, {
    path: ['checkOut'],
    message: 'A saída deve ser depois da entrada',
  });

export type ReservationFormValues = z.infer<typeof reservationSchema>;

export function toReservationInput(values: ReservationFormValues): ReservationInput {
  return {
    ...values,
    kennelId: values.kennelId ? Number(values.kennelId) : null,
    notes: values.notes || null,
  };
}
