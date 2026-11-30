import { ProfileLayout } from '@/components/ui/ProfileLayout';
import { QueryState } from '@/components/ui/QueryState';
import { useOwner } from '../queries';
import { OwnerCard } from './OwnerCard';
import { OwnerPetsSection } from './OwnerPetsSection';
import { OwnerStaysSection } from './OwnerStaysSection';

interface OwnerPanelProps {
  ownerId: number;
  onRemoved: () => void;
}

/** Tudo sobre o tutor, igual na página e no painel. */
export function OwnerPanel({ ownerId, onRemoved }: OwnerPanelProps) {
  const owner = useOwner(ownerId);
  return (
    <QueryState query={owner}>
      {(data) => (
        <ProfileLayout card={<OwnerCard owner={data} onRemoved={onRemoved} />}>
          <OwnerPetsSection owner={data} />
          <OwnerStaysSection ownerId={data.id} />
        </ProfileLayout>
      )}
    </QueryState>
  );
}
