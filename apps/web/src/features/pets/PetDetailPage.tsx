import { useNavigate, useParams } from 'react-router';
import { BackLink } from '@/components/ui/BackLink';
import { PetPanel } from './components/PetPanel';

export function PetDetailPage() {
  const petId = Number(useParams().petId);
  const navigate = useNavigate();

  return (
    <>
      <BackLink to="/pets">Pets</BackLink>
      <PetPanel petId={petId} onRemoved={() => void navigate('/pets')} />
    </>
  );
}
