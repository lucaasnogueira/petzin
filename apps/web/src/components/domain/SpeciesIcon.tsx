import { Cat, Dog, Rabbit } from 'lucide-react';
import type { Species } from '@/api/types';
import { speciesLabels } from '@/lib/labels';

const icons = { DOG: Dog, CAT: Cat, OTHER: Rabbit };

export function SpeciesIcon({ species }: { species: Species }) {
  const Icon = icons[species];
  return <Icon size={16} aria-label={speciesLabels[species]} role="img" />;
}
