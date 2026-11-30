import { BreedsPanel } from '../breeds/components/BreedsPanel';
import { OwnerForm } from '../owners/components/OwnerForm';
import { OwnerPanel } from '../owners/components/OwnerPanel';
import { PetForm } from '../pets/components/PetForm';
import { PetPanel } from '../pets/components/PetPanel';
import { ReservationForm } from '../reservations/components/ReservationForm';
import { ReservationPanel } from '../reservations/components/ReservationPanel';
import { shareablePetIds } from '../reservations/kennel-sharing';
import { useWorkspace, type Panel } from './workspace-context';

interface PanelContentProps {
  panel: Panel;
  onClose: () => void;
  /** Salvou, mas o formulário continua aberto para o próximo. */
  onSavedAndKept: () => void;
}

export function PanelContent({ panel, onClose, onSavedAndKept }: PanelContentProps) {
  const { open } = useWorkspace();

  switch (panel.type) {
    case 'owner':
      return <OwnerPanel ownerId={panel.id} onRemoved={onClose} />;
    case 'pet':
      return <PetPanel petId={panel.id} onRemoved={onClose} />;
    case 'reservation':
      return <ReservationPanel reservationId={panel.id} />;
    case 'new-owner': {
      const { onCreated } = panel;
      return (
        <OwnerForm
          initialName={panel.name}
          onSaved={(owner) => {
            onClose();
            if (onCreated) onCreated(owner);
            else open({ type: 'owner', id: owner.id });
          }}
          // Quem pediu o tutor (ex.: uma reserva em andamento) só quer o cadastro de volta.
          onSavedToReserve={
            onCreated
              ? undefined
              : (owner) => {
                  onClose();
                  open({
                    type: 'new-reservation',
                    ownerId: owner.id,
                    petIds: shareablePetIds(owner.pets),
                  });
                }
          }
        />
      );
    }
    case 'edit-owner':
      return <OwnerForm owner={panel.owner} onSaved={onClose} />;
    case 'new-pet':
      return (
        <PetForm
          ownerId={panel.ownerId}
          initialName={panel.name}
          onSaved={(pet) => {
            onClose();
            panel.onCreated?.(pet);
          }}
          onSavedToAddAnother={(pet) => {
            onSavedAndKept();
            panel.onCreated?.(pet);
          }}
        />
      );
    case 'edit-pet':
      return <PetForm pet={panel.pet} onSaved={onClose} />;
    case 'breeds':
      return <BreedsPanel initialSpecies={panel.species} />;
    case 'new-reservation':
      return (
        <ReservationForm
          initialOwnerId={panel.ownerId}
          initialPetIds={panel.petIds}
          initialCheckIn={panel.checkIn}
          initialKennelId={panel.kennelId}
          onCreated={onClose}
          onCreatedToAddAnother={onSavedAndKept}
        />
      );
  }
}
