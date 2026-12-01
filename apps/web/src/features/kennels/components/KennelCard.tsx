import type { Kennel } from '@/api/types';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/toast-context';
import { errorMessage } from '@/lib/error-message';
import { kennelStatus } from '../kennel-status';
import { useToggleKennel } from '../queries';
import './KennelCard.css';
import { KennelDoorButton } from './KennelDoorButton';

const statuses = {
  inactive: { label: 'Manutenção', tone: 'neutral' },
  occupied: { label: 'Ocupado', tone: 'info' },
  free: { label: 'Livre', tone: 'success' },
} as const;

export function KennelCard({ kennel }: { kennel: Kennel }) {
  const notify = useToast();
  const toggle = useToggleKennel();
  const status = kennelStatus(kennel);

  const handleToggle = () =>
    toggle.mutate(kennel, {
      onSuccess: ({ number, active }) =>
        notify(`Canil ${number} ${active ? 'ativado' : 'desativado'}.`),
      onError: (error) => notify(errorMessage(error, 'Falha ao atualizar o canil.'), 'error'),
    });

  return (
    <li className="kennel">
      <KennelDoorButton kennel={kennel} />
      <Badge tone={statuses[status].tone}>{statuses[status].label}</Badge>
      <Button variant="ghost" size="sm" loading={toggle.isPending} onClick={handleToggle}>
        {kennel.active ? 'Desativar' : 'Ativar'}
      </Button>
    </li>
  );
}
