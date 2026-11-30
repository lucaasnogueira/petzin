import { Cat, Dog, Rabbit } from 'lucide-react';
import type { Species } from '@/api/types';
import { speciesLabels } from '@/lib/labels';
import './SpeciesIcon.css';

const icons = { DOG: Dog, CAT: Cat, OTHER: Rabbit };
const iconSizes = { md: 18, lg: 34 };

interface SpeciesIconProps {
  species: Species;
  size?: 'md' | 'lg';
}

/** Avatar do pet: ícone e cor da espécie. */
export function SpeciesIcon({ species, size = 'md' }: SpeciesIconProps) {
  const Icon = icons[species];
  return (
    <span
      className={`species species--${size} species--${species.toLowerCase()}`}
      role="img"
      aria-label={speciesLabels[species]}
    >
      <Icon size={iconSizes[size]} aria-hidden />
    </span>
  );
}
