import { Plus } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import type { Species } from '@/api/types';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { PageHeader } from '@/components/ui/PageHeader';
import { Pagination } from '@/components/ui/Pagination';
import { QueryState } from '@/components/ui/QueryState';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { usePaginatedFilters } from '@/hooks/use-paginated-filters';
import { PetFilters, type PetFiltersValue } from './components/PetFilters';
import { PetForm } from './components/PetForm';
import { PetsTable } from './components/PetsTable';
import { usePets } from './queries';

const PAGE_SIZE = 15;

export function PetsPage() {
  const navigate = useNavigate();
  const [creating, setCreating] = useState(false);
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
          <Button icon={<Plus size={16} aria-hidden />} onClick={() => setCreating(true)}>
            Novo pet
          </Button>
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

      <Modal open={creating} title="Novo pet" onClose={() => setCreating(false)}>
        <PetForm onSaved={(pet) => void navigate(`/pets/${pet.id}`)} />
      </Modal>
    </>
  );
}
