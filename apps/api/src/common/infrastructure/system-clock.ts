import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Env } from '../../config/env';
import { type CalendarDate, todayIn } from '../domain/calendar-date';
import { Clock } from '../domain/clock';

/** "Hoje" no fuso do hotel (HOTEL_TIMEZONE), não no do servidor. */
@Injectable()
export class SystemClock extends Clock {
  private readonly timeZone: string;

  constructor(config: ConfigService<Env, true>) {
    super();
    this.timeZone = config.get('HOTEL_TIMEZONE', { infer: true });
  }

  today(): CalendarDate {
    return todayIn(this.timeZone);
  }
}
