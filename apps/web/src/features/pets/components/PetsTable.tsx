import { Link } from 'react-router';
import type { Pet } from '@/api/types';
import { SpeciesAndBreed } from '@/components/domain/SpeciesAndBreed';
import { SpeciesIcon } from '@/components/domain/SpeciesIcon';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { EmptyState } from '@/components/ui/EmptyState';
import { formatPhone } from '@/lib/format';

const columns: Array<Column<Pet>> = [
  {
    key: 'name',
    header: 'Pet',
    render: (pet) => (
      <span className="with-icon">
        <SpeciesIcon species={pet.species} />
        <Link to={`/pets/${pet.id}`}>{pet.name}</Link>
      </span>
    ),
  },
  { key: 'species', header: 'Espécie / raça', render: (pet) => <SpeciesAndBreed pet={pet} /> },
  {
    key: 'owner',
    header: 'Tutor',
    render: ({ owner }) => <Link to={`/owners/${owner.id}`}>{owner.name}</Link>,
  },
  { key: 'phone', header: 'Contato', render: ({ owner }) => formatPhone(owner.phone) },
];

export function PetsTable({ pets }: { pets: Pet[] }) {
  if (pets.length === 0) return <EmptyState title="Nenhum pet encontrado" />;
  return <DataTable columns={columns} rows={pets} />;
}
