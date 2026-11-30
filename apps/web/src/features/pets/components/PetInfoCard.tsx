import { Trash2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router';
import type { Pet } from '@/api/types';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useConfirm } from '@/components/ui/confirm-context';
import { DescriptionList } from '@/components/ui/DescriptionList';
import { ErrorAlert } from '@/components/ui/ErrorAlert';
import { useToast } from '@/components/ui/toast-context';
import { formatDate, formatPhone } from '@/lib/format';
import { useDeletePet } from '../queries';

export function PetInfoCard({ pet }: { pet: Pet }) {
  const navigate = useNavigate();
  const notify = useToast();
  const confirm = useConfirm();
  const deletePet = useDeletePet();
  const ownerPath = `/owners/${pet.owner.id}`;

  const handleDelete = async () => {
    const confirmed = await confirm({
      title: 'Remover pet',
      message: `Remover ${pet.name} e o histórico de saúde? Esta ação não pode ser desfeita.`,
      confirmLabel: 'Remover',
    });
    if (!confirmed) return;
    deletePet.mutate(pet.id, {
      onSuccess: () => {
        notify('Pet removido.');
        void navigate(ownerPath);
      },
    });
  };

  return (
    <Card title="Dados">
      <DescriptionList
        items={[
          ['Tutor', <Link to={ownerPath}>{pet.owner.name}</Link>],
          ['Contato', formatPhone(pet.owner.phone)],
          ['Nascimento', formatDate(pet.birthDate)],
          ['Observações', pet.notes ?? '—'],
        ]}
      />
      <ErrorAlert error={deletePet.error} title="Não foi possível remover" />
      <Button
        variant="ghost"
        size="sm"
        icon={<Trash2 size={14} aria-hidden />}
        loading={deletePet.isPending}
        onClick={() => void handleDelete()}
      >
        Remover pet
      </Button>
    </Card>
  );
}
