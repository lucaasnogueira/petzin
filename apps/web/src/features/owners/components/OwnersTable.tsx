import type { Owner } from '@/api/types';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { EmptyState } from '@/components/ui/EmptyState';
import { InitialsAvatar } from '@/components/ui/InitialsAvatar';
import { PanelLink } from '@/features/workspace/PanelLink';
import { formatPhone } from '@/lib/format';
import { OwnerPetsCount } from './OwnerPetsCount';
import { OwnerRowActions } from './OwnerRowActions';

const columns: Array<Column<Owner>> = [
  {
    key: 'name',
    header: 'Nome',
    render: (owner) => (
      <span className="with-icon">
        <InitialsAvatar name={owner.name} />
        <PanelLink type="owner" id={owner.id}>
          {owner.name}
        </PanelLink>
      </span>
    ),
  },
  { key: 'phone', header: 'Telefone', render: (owner) => formatPhone(owner.phone) },
  {
    key: 'email',
    header: 'E-mail',
    render: (owner) => owner.email ?? <span className="muted">—</span>,
  },
  { key: 'pets', header: 'Pets', render: (owner) => <OwnerPetsCount owner={owner} /> },
  {
    key: 'actions',
    header: 'Ações',
    hideHeader: true,
    render: (owner) => <OwnerRowActions owner={owner} />,
  },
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
