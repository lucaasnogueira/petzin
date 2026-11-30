import { Plus } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import type { OwnerDetail } from '@/api/types';
import { SpeciesAndBreed } from '@/components/domain/SpeciesAndBreed';
import { SpeciesIcon } from '@/components/domain/SpeciesIcon';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Modal } from '@/components/ui/Modal';
import { PetForm } from '@/features/pets/components/PetForm';
import './OwnerPetsCard.css';

export function OwnerPetsCard({ owner }: { owner: OwnerDetail }) {
  const [adding, setAdding] = useState(false);

  return (
    <Card
      title="Pets"
      actions={
        <Button
          size="sm"
          variant="secondary"
          icon={<Plus size={14} aria-hidden />}
          onClick={() => setAdding(true)}
        >
          Adicionar pet
        </Button>
      }
    >
      {owner.pets.length === 0 ? (
        <EmptyState title="Nenhum pet cadastrado" />
      ) : (
        <ul className="pet-list">
          {owner.pets.map((pet) => (
            <li key={pet.id}>
              <SpeciesIcon species={pet.species} />
              <Link to={`/pets/${pet.id}`}>{pet.name}</Link>
              <span className="muted">
                <SpeciesAndBreed pet={pet} />
              </span>
            </li>
          ))}
        </ul>
      )}

      <Modal open={adding} title={`Novo pet de ${owner.name}`} onClose={() => setAdding(false)}>
        <PetForm ownerId={owner.id} onSaved={() => setAdding(false)} />
      </Modal>
    </Card>
  );
}
