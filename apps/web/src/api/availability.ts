import { http } from './http';
import type { Availability, CalendarDate, Occupancy } from './types';

export const availabilityApi = {
  check: (checkIn: CalendarDate, checkOut: CalendarDate, signal?: AbortSignal) =>
    http<Availability>('/availability', { query: { checkIn, checkOut }, signal }),
  occupancy: (from: CalendarDate, to: CalendarDate) =>
    http<Occupancy>('/availability/occupancy', { query: { from, to } }),
};
