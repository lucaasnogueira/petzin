import { z } from 'zod';
import { SPECIES } from '@/api/types';
import { hotelToday } from '@/lib/dates';

export const petSchema = z.object({
  ownerId: z.number({
    required_error: 'Selecione o tutor',
    invalid_type_error: 'Selecione o tutor',
  }),
  name: z.string().trim().min(1, 'Informe o nome').max(80, 'Use no máximo 80 caracteres'),
  species: z.enum(SPECIES),
  breed: z.string().trim().max(80, 'Use no máximo 80 caracteres'),
  birthDate: z
    .string()
    .refine((value) => !value || value <= hotelToday(), 'A data não pode estar no futuro'),
  notes: z.string().trim().max(500, 'Use no máximo 500 caracteres'),
});

export type PetFormValues = z.infer<typeof petSchema>;
