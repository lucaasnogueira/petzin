import type { Species } from '@/api/types';
import { SpeciesSelect } from '@/components/domain/SpeciesSelect';
import { FilterBar } from '@/components/ui/FilterBar';
import { SearchInput } from '@/components/ui/SearchInput';

export interface PetFiltersValue {
  search: string;
  /** Vazio = todas. */
  species: Species | '';
}

interface PetFiltersProps {
  value: PetFiltersValue;
  onChange: (changes: Partial<PetFiltersValue>) => void;
}

export function PetFilters({ value, onChange }: PetFiltersProps) {
  return (
    <FilterBar>
      <SearchInput
        label="Buscar pets"
        placeholder="Buscar por nome, raça ou tutor"
        value={value.search}
        onChange={(search) => onChange({ search })}
      />
      <div className="filters__select">
        <SpeciesSelect
          aria-label="Filtrar por espécie"
          placeholder="Todas as espécies"
          clearable
          value={value.species}
          onChange={(species) => onChange({ species })}
        />
      </div>
    </FilterBar>
  );
}
