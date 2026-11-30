import type { ReactNode } from 'react';
import type { PetSummary } from '@/api/types';
import { SpeciesAndBreed } from '@/components/domain/SpeciesAndBreed';
import { SpeciesIcon } from '@/components/domain/SpeciesIcon';
import { PanelLink } from '@/features/workspace/PanelLink';
import './PetList.css';

interface PetListProps {
  pets: PetSummary[];
  /** Atalho à direita de cada pet. */
  renderAction?: (pet: PetSummary) => ReactNode;
}

export function PetList({ pets, renderAction }: PetListProps) {
  return (
    <ul className="pet-list">
      {pets.map((pet) => (
        <li key={pet.id}>
          <SpeciesIcon species={pet.species} />
          <div>
            <PanelLink type="pet" id={pet.id}>
              {pet.name}
            </PanelLink>
            <span className="muted small">
              <SpeciesAndBreed pet={pet} />
            </span>
          </div>
          {renderAction?.(pet)}
        </li>
      ))}
    </ul>
  );
}
