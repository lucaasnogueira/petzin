import { http } from './http';
import type { DailyRate, DailyRateInput } from './types';

export const dailyRatesApi = {
  list: () => http<DailyRate[]>('/daily-rates'),
  schedule: (input: DailyRateInput) =>
    http<DailyRate>('/daily-rates', { method: 'POST', body: input }),
};
