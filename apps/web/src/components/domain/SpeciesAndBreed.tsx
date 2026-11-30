import type { PetSummary } from '@/api/types';
import { speciesLabels } from '@/lib/labels';

/** "Cachorro · Labrador" */
export function SpeciesAndBreed({ pet }: { pet: Pick<PetSummary, 'species' | 'breed'> }) {
  return (
    <>
      {speciesLabels[pet.species]}
      {pet.breed && <span className="muted"> · {pet.breed}</span>}
    </>
  );
}
