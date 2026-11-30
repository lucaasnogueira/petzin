/** Contratos da API (espelham os DTOs de resposta documentados no Swagger). */

export const SPECIES = ['DOG', 'CAT', 'OTHER'] as const;
export type Species = (typeof SPECIES)[number];

export const HEALTH_RECORD_TYPES = [
  'VACCINE',
  'CONSULTATION',
  'MEDICATION',
  'ALLERGY',
  'OBSERVATION',
] as const;
export type HealthRecordType = (typeof HEALTH_RECORD_TYPES)[number];

type ReservationStatus = 'CONFIRMED' | 'CANCELLED';
export type ReservationPhase = 'CANCELLED' | 'UPCOMING' | 'IN_PROGRESS' | 'FINISHED';

/** Data de calendário 'AAAA-MM-DD'. */
export type CalendarDate = string;
/** Decimal em string, ex.: "80.00". */
type Money = string;

export interface PageQuery {
  page?: number;
  pageSize?: number;
}

export interface Page<T> {
  data: T[];
  meta: { page: number; pageSize: number; total: number; totalPages: number };
}

export interface PetSummary {
  id: number;
  name: string;
  species: Species;
  breed: string | null;
}

export interface Owner {
  id: number;
  name: string;
  phone: string;
  email: string | null;
  petsCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface OwnerDetail extends Owner {
  pets: PetSummary[];
}

export interface OwnerInput {
  name: string;
  phone: string;
  email?: string | null;
}

export interface Pet extends PetSummary {
  birthDate: CalendarDate | null;
  notes: string | null;
  owner: { id: number; name: string; phone: string };
  createdAt: string;
  updatedAt: string;
}

export interface PetInput {
  ownerId: number;
  name: string;
  species: Species;
  breed?: string | null;
  birthDate?: CalendarDate | null;
  notes?: string | null;
}

export type PetChanges = Omit<PetInput, 'ownerId'>;

export interface HealthRecord {
  id: number;
  petId: number;
  type: HealthRecordType;
  description: string;
  recordedAt: CalendarDate;
  createdAt: string;
}

export interface HealthRecordInput {
  type: HealthRecordType;
  description: string;
  recordedAt: CalendarDate;
}

export interface Reservation {
  id: number;
  status: ReservationStatus;
  phase: ReservationPhase;
  checkIn: CalendarDate;
  checkOut: CalendarDate;
  nights: number;
  dailyRate: Money;
  totalAmount: Money;
  notes: string | null;
  owner: { id: number; name: string; phone: string };
  kennel: { id: number; number: number };
  pets: PetSummary[];
  cancelledAt: string | null;
  createdAt: string;
}

export interface ReservationInput {
  ownerId: number;
  petIds: number[];
  checkIn: CalendarDate;
  checkOut: CalendarDate;
  kennelId?: number | null;
  notes?: string | null;
}

export interface Availability {
  checkIn: CalendarDate;
  checkOut: CalendarDate;
  nights: number;
  available: boolean;
  totalKennels: number;
  availableKennelsCount: number;
  availableKennels: Array<{ id: number; number: number }>;
  dailyRate: Money;
  estimatedTotal: Money;
}

export interface Occupancy {
  totalKennels: number;
  days: Array<{ date: CalendarDate; occupied: number; available: number; occupancyRate: number }>;
}

export interface Kennel {
  id: number;
  number: number;
  active: boolean;
  occupiedToday: boolean;
  currentReservationId: number | null;
}

export interface DailyRate {
  id: number;
  amount: Money;
  validFrom: CalendarDate;
  createdAt: string;
}

export interface DailyRateInput {
  amount: number;
  validFrom: CalendarDate;
}

export interface Breed {
  id: number;
  species: Species;
  name: string;
  petsCount: number;
}

export interface BreedsInput {
  species: Species;
  names: string[];
}

export interface BreedsCreated {
  created: Array<Omit<Breed, 'petsCount'>>;
  skipped: number;
}
