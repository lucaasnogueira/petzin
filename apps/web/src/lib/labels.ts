import type { HealthRecordType, ReservationPhase, Species } from '@/api/types';

export const speciesLabels: Record<Species, string> = {
  DOG: 'Cachorro',
  CAT: 'Gato',
  OTHER: 'Outro',
};

export const healthRecordLabels: Record<HealthRecordType, string> = {
  VACCINE: 'Vacina',
  CONSULTATION: 'Consulta',
  MEDICATION: 'Medicação',
  ALLERGY: 'Alergia',
  OBSERVATION: 'Observação',
};

export const phaseLabels: Record<ReservationPhase, string> = {
  UPCOMING: 'Agendada',
  IN_PROGRESS: 'Hospedado',
  FINISHED: 'Concluída',
  CANCELLED: 'Cancelada',
};
