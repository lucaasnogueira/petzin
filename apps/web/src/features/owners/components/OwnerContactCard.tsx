import { Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router';
import type { OwnerDetail } from '@/api/types';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useConfirm } from '@/components/ui/confirm-context';
import { DescriptionList } from '@/components/ui/DescriptionList';
import { ErrorAlert } from '@/components/ui/ErrorAlert';
import { useToast } from '@/components/ui/toast-context';
import { formatPhone } from '@/lib/format';
import { useDeleteOwner } from '../queries';

export function OwnerContactCard({ owner }: { owner: OwnerDetail }) {
  const navigate = useNavigate();
  const notify = useToast();
  const confirm = useConfirm();
  const deleteOwner = useDeleteOwner();

  const handleDelete = async () => {
    const confirmed = await confirm({
      title: 'Remover tutor',
      message: `Remover ${owner.name}? Esta ação não pode ser desfeita.`,
      confirmLabel: 'Remover',
    });
    if (!confirmed) return;
    deleteOwner.mutate(owner.id, {
      onSuccess: () => {
        notify('Tutor removido.');
        void navigate('/owners');
      },
    });
  };

  return (
    <Card title="Contato">
      <DescriptionList
        items={[
          ['Telefone', formatPhone(owner.phone)],
          ['E-mail', owner.email ?? '—'],
        ]}
      />
      <ErrorAlert error={deleteOwner.error} title="Não foi possível remover" />
      <Button
        variant="ghost"
        size="sm"
        icon={<Trash2 size={14} aria-hidden />}
        loading={deleteOwner.isPending}
        onClick={() => void handleDelete()}
      >
        Remover tutor
      </Button>
    </Card>
  );
}
