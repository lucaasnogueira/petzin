import type { Kennel } from '@/api/types';

export type KennelStatus = 'inactive' | 'occupied' | 'free';

export function kennelStatus({ active, occupiedToday }: Kennel): KennelStatus {
  if (!active) return 'inactive';
  return occupiedToday ? 'occupied' : 'free';
}
