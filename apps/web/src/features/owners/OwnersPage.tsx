import { Plus } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { PageHeader } from '@/components/ui/PageHeader';
import { Pagination } from '@/components/ui/Pagination';
import { QueryState } from '@/components/ui/QueryState';
import { SearchInput } from '@/components/ui/SearchInput';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { usePaginatedFilters } from '@/hooks/use-paginated-filters';
import { OwnerForm } from './components/OwnerForm';
import { OwnersTable } from './components/OwnersTable';
import { useOwners } from './queries';

const PAGE_SIZE = 15;

export function OwnersPage() {
  const navigate = useNavigate();
  const [creating, setCreating] = useState(false);
  const { filters, updateFilters, page, setPage } = usePaginatedFilters({ search: '' });
  const search = useDebouncedValue(filters.search);
  const owners = useOwners({ search, page, pageSize: PAGE_SIZE });

  return (
    <>
      <PageHeader
        title="Tutores"
        subtitle="Donos dos pets. Os dados de contato ficam em um só lugar."
        actions={
          <Button icon={<Plus size={16} aria-hidden />} onClick={() => setCreating(true)}>
            Novo tutor
          </Button>
        }
      />
      <Card>
        <SearchInput
          label="Buscar tutores"
          placeholder="Buscar por nome, telefone ou e-mail"
          value={filters.search}
          onChange={(value) => updateFilters({ search: value })}
        />
        <QueryState query={owners}>
          {(result) => (
            <>
              <OwnersTable owners={result.data} isSearch={search !== ''} />
              <Pagination meta={result.meta} onChange={setPage} />
            </>
          )}
        </QueryState>
      </Card>

      <Modal open={creating} title="Novo tutor" onClose={() => setCreating(false)}>
        <OwnerForm onSaved={(owner) => void navigate(`/owners/${owner.id}`)} />
      </Modal>
    </>
  );
}
