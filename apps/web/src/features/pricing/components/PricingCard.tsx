import { Card } from '@/components/ui/Card';
import { QueryState } from '@/components/ui/QueryState';
import { useDailyRates } from '../queries';
import { DailyRateForm } from './DailyRateForm';
import { DailyRatesTable } from './DailyRatesTable';

export function PricingCard() {
  const rates = useDailyRates();
  return (
    <Card title="Diária por canil">
      <p className="muted small">
        Mudanças de preço valem a partir da data escolhida e não alteram reservas já feitas.
      </p>
      <DailyRateForm />
      <QueryState query={rates}>{(items) => <DailyRatesTable rates={items} />}</QueryState>
    </Card>
  );
}
