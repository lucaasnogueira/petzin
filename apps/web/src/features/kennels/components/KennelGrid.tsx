import { Card } from '@/components/ui/Card';
import { QueryState } from '@/components/ui/QueryState';
import { useKennels } from '../queries';
import { KennelCard } from './KennelCard';
import './KennelGrid.css';

export function KennelGrid() {
  const kennels = useKennels();
  return (
    <Card title="Canis">
      <QueryState query={kennels}>
        {(items) => (
          <ul className="kennel-grid">
            {items.map((kennel) => (
              <KennelCard key={kennel.id} kennel={kennel} />
            ))}
          </ul>
        )}
      </QueryState>
    </Card>
  );
}
