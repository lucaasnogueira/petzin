import { z } from 'zod';

/** Validação no cliente para feedback imediato; a API valida de novo (fonte da verdade). */
export const ownerSchema = z.object({
  name: z.string().trim().min(1, 'Informe o nome').max(120, 'Use no máximo 120 caracteres'),
  phone: z
    .string()
    .transform((value) => value.replace(/\D/g, ''))
    .pipe(z.string().regex(/^\d{10,13}$/, 'Informe DDD + número (o 55 do país é opcional)')),
  email: z
    .string()
    .trim()
    .max(160, 'Use no máximo 160 caracteres')
    .refine(
      (value) => value === '' || z.string().email().safeParse(value).success,
      'E-mail inválido',
    ),
});

export type OwnerFormInput = z.input<typeof ownerSchema>;
export type OwnerFormOutput = z.output<typeof ownerSchema>;
