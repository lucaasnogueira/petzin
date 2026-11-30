import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { QueryState } from '@/components/ui/QueryState';
import { useHealthRecords } from '../queries';
import { HealthRecordForm } from './HealthRecordForm';
import { HealthRecordTimeline } from './HealthRecordTimeline';

/** Histórico de saúde individual do pet: a resposta à pergunta "e o histórico médico do Rex?". */
export function HealthRecordsCard({ petId }: { petId: number }) {
  const records = useHealthRecords(petId);

  return (
    <Card title="Histórico de saúde">
      <HealthRecordForm petId={petId} />
      <QueryState query={records}>
        {(items) =>
          items.length === 0 ? (
            <EmptyState
              title="Sem registros de saúde"
              description="Vacinas, consultas, alergias e medicações aparecem aqui."
            />
          ) : (
            <HealthRecordTimeline petId={petId} records={items} />
          )
        }
      </QueryState>
    </Card>
  );
}
