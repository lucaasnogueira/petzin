import type { HealthRecord } from '@/api/types';
import { useConfirm } from '@/components/ui/confirm-context';
import { useToast } from '@/components/ui/toast-context';
import { errorMessage } from '@/lib/error-message';
import { useDeleteHealthRecord } from '../queries';
import { HealthRecordItem } from './HealthRecordItem';
import './HealthRecordTimeline.css';

interface HealthRecordTimelineProps {
  petId: number;
  records: HealthRecord[];
}

export function HealthRecordTimeline({ petId, records }: HealthRecordTimelineProps) {
  const confirm = useConfirm();
  const notify = useToast();
  const remove = useDeleteHealthRecord(petId);

  const handleRemove = async (record: HealthRecord) => {
    const confirmed = await confirm({
      title: 'Remover registro',
      message: `Remover "${record.description}" do histórico de saúde?`,
      confirmLabel: 'Remover',
    });
    if (!confirmed) return;
    remove.mutate(record.id, {
      onSuccess: () => notify('Registro removido.'),
      onError: (error) => notify(errorMessage(error, 'Falha ao remover o registro.'), 'error'),
    });
  };

  return (
    <ol className="timeline">
      {records.map((record) => (
        <HealthRecordItem
          key={record.id}
          record={record}
          onRemove={() => void handleRemove(record)}
        />
      ))}
    </ol>
  );
}
