import { Button } from '@/components/ui/Button';
import { InitialsAvatar } from '@/components/ui/InitialsAvatar';
import { formatPhone } from '@/lib/format';
import { useOwner } from '../queries';

interface SelectedOwnerProps {
  id: string;
  ownerId: number;
  onChange: () => void;
}

export function SelectedOwner({ id, ownerId, onChange }: SelectedOwnerProps) {
  const { data: owner } = useOwner(ownerId);
  return (
    <div id={id} className="owner-picker__selected">
      <InitialsAvatar name={owner?.name ?? ' '} />
      <span className="owner-picker__text">
        <strong>{owner?.name ?? 'Carregando...'}</strong>
        <span className="muted small">{owner && formatPhone(owner.phone)}</span>
      </span>
      <Button variant="secondary" size="sm" onClick={onChange}>
        Trocar
      </Button>
    </div>
  );
}
