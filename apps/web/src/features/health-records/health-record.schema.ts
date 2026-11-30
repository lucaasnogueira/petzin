import { z } from 'zod';
import { HEALTH_RECORD_TYPES } from '@/api/types';
import { hotelToday } from '@/lib/dates';

export const healthRecordSchema = z.object({
  type: z.enum(HEALTH_RECORD_TYPES),
  description: z
    .string()
    .trim()
    .min(1, 'Descreva o registro')
    .max(1000, 'Use no máximo 1000 caracteres'),
  recordedAt: z
    .string()
    .min(1, 'Informe a data')
    .refine((value) => value <= hotelToday(), 'A data não pode estar no futuro'),
});

export type HealthRecordFormValues = z.infer<typeof healthRecordSchema>;
