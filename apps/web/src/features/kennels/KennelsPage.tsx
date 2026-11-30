import { PageHeader } from '@/components/ui/PageHeader';
import { PricingCard } from '../pricing/components/PricingCard';
import { KennelGrid } from './components/KennelGrid';

export function KennelsPage() {
  return (
    <>
      <PageHeader
        title="Canis e preços"
        subtitle="Situação dos canis hoje e a tabela de diárias."
      />
      <div className="grid grid--form">
        <KennelGrid />
        <PricingCard />
      </div>
    </>
  );
}
