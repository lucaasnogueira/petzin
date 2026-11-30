import type { ReservationPhase } from '@/api/types';
import { phaseLabels } from '@/lib/labels';
import { Badge } from '../ui/Badge';

const tones = {
  UPCOMING: 'warning',
  IN_PROGRESS: 'info',
  FINISHED: 'neutral',
  CANCELLED: 'danger',
} as const;

export function PhaseBadge({ phase }: { phase: ReservationPhase }) {
  return <Badge tone={tones[phase]}>{phaseLabels[phase]}</Badge>;
}
