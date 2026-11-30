import { Minus, Plus } from 'lucide-react';
import { IconButton } from '@/components/ui/IconButton';
import { pluralize } from '@/lib/format';

interface NightStepperProps {
  nights: number;
  onChange: (nights: number) => void;
}

export function NightStepper({ nights, onChange }: NightStepperProps) {
  return (
    <div className="night-stepper">
      <IconButton
        label="Uma noite a menos"
        disabled={nights <= 1}
        onClick={() => onChange(nights - 1)}
      >
        <Minus size={17} />
      </IconButton>
      <strong aria-live="polite">{pluralize(nights, 'noite', 'noites')}</strong>
      <IconButton label="Uma noite a mais" onClick={() => onChange(nights + 1)}>
        <Plus size={17} />
      </IconButton>
    </div>
  );
}
