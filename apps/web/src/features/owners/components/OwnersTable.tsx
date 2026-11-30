import { Link } from 'react-router';
import type { Owner } from '@/api/types';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { EmptyState } from '@/components/ui/EmptyState';
import { formatPhone, pluralize } from '@/lib/format';

const columns: Array<Column<Owner>> = [
  {
    key: 'name',
    header: 'Nome',
    render: (owner) => <Link to={`/owners/${owner.id}`}>{owner.name}</Link>,
  },
  { key: 'phone', header: 'Telefone', render: (owner) => formatPhone(owner.phone) },
  {
    key: 'email',
    header: 'E-mail',
    render: (owner) => owner.email ?? <span className="muted">—</span>,
  },
  { key: 'pets', header: 'Pets', render: (owner) => pluralize(owner.petsCount, 'pet', 'pets') },
];

interface OwnersTableProps {
  owners: Owner[];
  /** Muda a mensagem de lista vazia. */
  isSearch: boolean;
}

export function OwnersTable({ owners, isSearch }: OwnersTableProps) {
  if (owners.length > 0) return <DataTable columns={columns} rows={owners} />;
  return isSearch ? (
    <EmptyState title="Nenhum tutor encontrado" description="Tente outro termo de busca." />
  ) : (
    <EmptyState
      title="Nenhum tutor cadastrado"
      description="Cadastre o primeiro tutor para começar."
    />
  );
}
