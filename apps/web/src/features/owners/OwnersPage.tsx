import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { PageHeader } from '@/components/ui/PageHeader';
import { Pagination } from '@/components/ui/Pagination';
import { QueryState } from '@/components/ui/QueryState';
import { SearchInput } from '@/components/ui/SearchInput';
import { useWorkspace } from '@/features/workspace/workspace-context';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { usePaginatedFilters } from '@/hooks/use-paginated-filters';
import { OwnersTable } from './components/OwnersTable';
import { useOwners } from './queries';

const PAGE_SIZE = 15;

export function OwnersPage() {
  const { open } = useWorkspace();
  const { filters, updateFilters, page, setPage } = usePaginatedFilters({ search: '' });
  const search = useDebouncedValue(filters.search);
  const owners = useOwners({ search, page, pageSize: PAGE_SIZE });

  return (
    <>
      <PageHeader
        title="Tutores"
        subtitle="Donos dos pets. Os dados de contato ficam em um só lugar."
        actions={
          <Button icon={<Plus size={16} aria-hidden />} onClick={() => open({ type: 'new-owner' })}>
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
    </>
  );
}
