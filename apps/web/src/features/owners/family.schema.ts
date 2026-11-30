import { z } from 'zod';
import type { PetInput } from '@/api/types';
import { SPECIES } from '@/api/types';
import { ownerSchema } from './owner.schema';

const familyPetSchema = z
  .object({
    name: z.string().trim().max(80, 'Use no máximo 80 caracteres'),
    species: z.enum(SPECIES),
    breed: z.string().trim().max(80, 'Use no máximo 80 caracteres'),
  })
  .refine(({ name, breed }) => name !== '' || breed === '', {
    path: ['name'],
    message: 'Informe o nome do pet',
  });

/** Tutor e, no cadastro, os pets dele. Linha de pet em branco é ignorada. */
export const familySchema = ownerSchema.extend({
  pets: z.array(familyPetSchema).transform((pets) => pets.filter(({ name }) => name !== '')),
});

export type FamilyFormInput = z.input<typeof familySchema>;
export type FamilyFormOutput = z.output<typeof familySchema>;
export type FamilyPet = FamilyFormOutput['pets'][number];

export const emptyFamilyPet: FamilyPet = { name: '', species: 'DOG', breed: '' };

export function toPetInput(pet: FamilyPet, ownerId: number): PetInput {
  return { ownerId, name: pet.name, species: pet.species, breed: pet.breed || null };
}
