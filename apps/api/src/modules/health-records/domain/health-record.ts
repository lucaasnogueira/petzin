import type { CalendarDate } from '../../../common/domain/calendar-date';

export const HEALTH_RECORD_TYPES = [
  'VACCINE',
  'CONSULTATION',
  'MEDICATION',
  'ALLERGY',
  'OBSERVATION',
] as const;
export type HealthRecordType = (typeof HEALTH_RECORD_TYPES)[number];

export interface HealthRecord {
  id: number;
  petId: number;
  type: HealthRecordType;
  description: string;
  recordedAt: CalendarDate;
  createdAt: Date;
}
