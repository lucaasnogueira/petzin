import { useState } from 'react';
import { SPECIES, type Species } from '@/api/types';
import '@/components/ui/Field.css';
import { EmptyState } from '@/components/ui/EmptyState';
import { Pagination } from '@/components/ui/Pagination';
import { QueryState } from '@/components/ui/QueryState';
import { SearchInput } from '@/components/ui/SearchInput';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { usePaginatedFilters } from '@/hooks/use-paginated-filters';
import { speciesLabels } from '@/lib/labels';
import { useBreeds } from '../queries';
import { BreedRow } from './BreedRow';
import { BreedsAdder } from './BreedsAdder';
import './BreedsPanel.css';

const PAGE_SIZE = 12;

const speciesOptions = SPECIES.map((value) => ({ value, label: speciesLabels[value] }));

/** Todas as operações de raça em uma tela: adicionar várias, buscar, renomear e remover. */
export function BreedsPanel({ initialSpecies = 'DOG' }: { initialSpecies?: Species }) {
  const [species, setSpecies] = useState(initialSpecies);
  const { filters, updateFilters, page, setPage } = usePaginatedFilters({ search: '' });
  const search = useDebouncedValue(filters.search);
  const breeds = useBreeds({ species, search, page, pageSize: PAGE_SIZE });

  const changeSpecies = (next: Species) => {
    setSpecies(next);
    updateFilters({ search: '' });
  };

  return (
    <div className="breeds">
      <SegmentedControl
        label="Espécie"
        options={speciesOptions}
        value={species}
        onChange={changeSpecies}
      />
      <BreedsAdder key={species} species={species} />
      <SearchInput
        label="Buscar raças"
        placeholder="Buscar raça"
        value={filters.search}
        onChange={(value) => updateFilters({ search: value })}
      />
      <QueryState query={breeds}>
        {({ data, meta }) =>
          data.length === 0 ? (
            <EmptyState
              title={search ? 'Nenhuma raça encontrada' : 'Nenhuma raça cadastrada'}
              description="Adicione pelo campo acima."
            />
          ) : (
            <>
              <ul className="breeds__list">
                {data.map((breed) => (
                  <BreedRow key={breed.id} breed={breed} />
                ))}
              </ul>
              <Pagination meta={meta} onChange={setPage} />
            </>
          )
        }
      </QueryState>
    </div>
  );
}
