import type { Pet } from '@/api/types';
import { SpeciesAndBreed } from '@/components/domain/SpeciesAndBreed';
import { SpeciesIcon } from '@/components/domain/SpeciesIcon';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { EmptyState } from '@/components/ui/EmptyState';
import { PanelLink } from '@/features/workspace/PanelLink';
import { formatPhone } from '@/lib/format';
import { PetRowActions } from './PetRowActions';

const columns: Array<Column<Pet>> = [
  {
    key: 'name',
    header: 'Pet',
    render: (pet) => (
      <span className="with-icon">
        <SpeciesIcon species={pet.species} />
        <PanelLink type="pet" id={pet.id}>
          {pet.name}
        </PanelLink>
      </span>
    ),
  },
  { key: 'species', header: 'Espécie / raça', render: (pet) => <SpeciesAndBreed pet={pet} /> },
  {
    key: 'owner',
    header: 'Tutor',
    render: ({ owner }) => (
      <PanelLink type="owner" id={owner.id}>
        {owner.name}
      </PanelLink>
    ),
  },
  { key: 'phone', header: 'Contato', render: ({ owner }) => formatPhone(owner.phone) },
  {
    key: 'actions',
    header: 'Ações',
    hideHeader: true,
    render: (pet) => <PetRowActions pet={pet} />,
  },
];

export function PetsTable({ pets }: { pets: Pet[] }) {
  if (pets.length === 0) return <EmptyState title="Nenhum pet encontrado" />;
  return <DataTable columns={columns} rows={pets} />;
}
