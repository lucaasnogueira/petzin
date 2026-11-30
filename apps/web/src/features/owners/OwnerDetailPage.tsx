import { useNavigate, useParams } from 'react-router';
import { BackLink } from '@/components/ui/BackLink';
import { OwnerPanel } from './components/OwnerPanel';

export function OwnerDetailPage() {
  const ownerId = Number(useParams().ownerId);
  const navigate = useNavigate();

  return (
    <>
      <BackLink to="/owners">Tutores</BackLink>
      <OwnerPanel ownerId={ownerId} onRemoved={() => void navigate('/owners')} />
    </>
  );
}
