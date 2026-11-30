import {
  NotebookPen,
  Pill,
  ShieldAlert,
  Stethoscope,
  Syringe,
  type LucideIcon,
} from 'lucide-react';
import type { HealthRecordType } from '@/api/types';

export const healthRecordIcons: Record<HealthRecordType, LucideIcon> = {
  VACCINE: Syringe,
  CONSULTATION: Stethoscope,
  MEDICATION: Pill,
  ALLERGY: ShieldAlert,
  OBSERVATION: NotebookPen,
};
