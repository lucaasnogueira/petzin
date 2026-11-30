import { ProfileLayout } from '@/components/ui/ProfileLayout';
import { QueryState } from '@/components/ui/QueryState';
import { HealthSection } from '@/features/health-records/components/HealthSection';
import { usePet } from '../queries';
import { PetCard } from './PetCard';
import { PetStaysSection } from './PetStaysSection';

interface PetPanelProps {
  petId: number;
  onRemoved: () => void;
}

/** Prontuário do pet, igual na página e no painel. */
export function PetPanel({ petId, onRemoved }: PetPanelProps) {
  const pet = usePet(petId);

  return (
    <QueryState query={pet}>
      {(data) => (
        <ProfileLayout card={<PetCard pet={data} onRemoved={onRemoved} />}>
          <HealthSection petId={data.id} />
          <PetStaysSection pet={data} />
        </ProfileLayout>
      )}
    </QueryState>
  );
}
