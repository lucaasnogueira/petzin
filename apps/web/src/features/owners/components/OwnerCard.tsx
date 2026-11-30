import { CalendarPlus, Pencil, Trash2 } from 'lucide-react';
import type { OwnerDetail } from '@/api/types';
import { IdentityCard } from '@/components/domain/IdentityCard';
import { PhoneLink } from '@/components/domain/PhoneLink';
import { Button } from '@/components/ui/Button';
import { InitialsAvatar } from '@/components/ui/InitialsAvatar';
import { useWorkspace } from '@/features/workspace/workspace-context';
import { pluralize } from '@/lib/format';
import { useRemoveOwner } from '../use-remove-owner';

interface OwnerCardProps {
  owner: OwnerDetail;
  onRemoved: () => void;
}

export function OwnerCard({ owner, onRemoved }: OwnerCardProps) {
  const { open } = useWorkspace();
  const { removeOwner, isRemoving } = useRemoveOwner();

  return (
    <IdentityCard
      media={<InitialsAvatar name={owner.name} size="lg" />}
      title={owner.name}
      subtitle={pluralize(owner.pets.length, 'pet cadastrado', 'pets cadastrados')}
      facts={[
        ['Telefone', <PhoneLink phone={owner.phone} />],
        [
          'E-mail',
          owner.email ? <a href={`mailto:${owner.email}`}>{owner.email}</a> : 'Não informado',
        ],
      ]}
      actions={
        <>
          <Button
            variant="accent"
            icon={<CalendarPlus size={18} aria-hidden />}
            onClick={() => open({ type: 'new-reservation', ownerId: owner.id })}
          >
            Nova reserva
          </Button>
          <Button
            variant="ghost"
            icon={<Pencil size={16} aria-hidden />}
            onClick={() => open({ type: 'edit-owner', owner })}
          >
            Editar
          </Button>
          <Button
            variant="ghost"
            icon={<Trash2 size={16} aria-hidden />}
            loading={isRemoving}
            onClick={() => void removeOwner(owner, onRemoved)}
          >
            Remover
          </Button>
        </>
      }
    />
  );
}
