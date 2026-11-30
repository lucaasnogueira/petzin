import type { Species } from '@/api/types';
import { FilterBar } from '@/components/ui/FilterBar';
import { LabelOptions } from '@/components/ui/LabelOptions';
import { SearchInput } from '@/components/ui/SearchInput';
import { speciesLabels } from '@/lib/labels';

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
      <select
        className="input input--inline"
        aria-label="Filtrar por espécie"
        value={value.species}
        onChange={(event) => onChange({ species: event.target.value as Species | '' })}
      >
        <option value="">Todas as espécies</option>
        <LabelOptions labels={speciesLabels} />
      </select>
    </FilterBar>
  );
}
