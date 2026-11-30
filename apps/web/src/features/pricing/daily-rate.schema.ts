import { z } from 'zod';
import { hotelToday } from '@/lib/dates';

const MAX_DAILY_RATE = 100_000;

export const dailyRateSchema = z.object({
  amount: z
    .string()
    .trim()
    .min(1, 'Informe o valor')
    .regex(/^\d+([.,]\d{1,2})?$/, 'Use um valor positivo com no máximo 2 casas decimais')
    .transform((value) => Number(value.replace(',', '.')))
    .pipe(
      z
        .number()
        .positive('O valor deve ser maior que zero')
        .max(MAX_DAILY_RATE, 'Valor acima do permitido'),
    ),
  validFrom: z
    .string()
    .refine((value) => value >= hotelToday(), 'A vigência não pode ser no passado'),
});

export type DailyRateFormInput = z.input<typeof dailyRateSchema>;
export type DailyRateFormOutput = z.output<typeof dailyRateSchema>;
