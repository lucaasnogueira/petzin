import { ListPlus, Plus } from 'lucide-react';
import type { Species } from '@/api/types';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { PageHeader } from '@/components/ui/PageHeader';
import { Pagination } from '@/components/ui/Pagination';
import { QueryState } from '@/components/ui/QueryState';
import { useWorkspace } from '@/features/workspace/workspace-context';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { usePaginatedFilters } from '@/hooks/use-paginated-filters';
import { PetFilters, type PetFiltersValue } from './components/PetFilters';
import { PetsTable } from './components/PetsTable';
import { usePets } from './queries';

const PAGE_SIZE = 15;

export function PetsPage() {
  const { open } = useWorkspace();
  const { filters, updateFilters, page, setPage } = usePaginatedFilters<PetFiltersValue>({
    search: '',
    species: '',
  });
  const search = useDebouncedValue(filters.search);
  const species: Species | undefined = filters.species || undefined;
  const pets = usePets({ search, species, page, pageSize: PAGE_SIZE });

  return (
    <>
      <PageHeader
        title="Pets"
        subtitle="Cada animal tem seu cadastro, histórico de saúde e de hospedagens."
        actions={
          <>
            <Button
              variant="secondary"
              icon={<ListPlus size={16} aria-hidden />}
              onClick={() => open({ type: 'breeds' })}
            >
              Raças
            </Button>
            <Button icon={<Plus size={16} aria-hidden />} onClick={() => open({ type: 'new-pet' })}>
              Novo pet
            </Button>
          </>
        }
      />
      <Card>
        <PetFilters value={filters} onChange={updateFilters} />
        <QueryState query={pets}>
          {(result) => (
            <>
              <PetsTable pets={result.data} />
              <Pagination meta={result.meta} onChange={setPage} />
            </>
          )}
        </QueryState>
      </Card>
    </>
  );
}
