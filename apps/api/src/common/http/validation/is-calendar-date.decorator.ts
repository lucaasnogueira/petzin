import { registerDecorator, type ValidationOptions } from 'class-validator';
import { isValidCalendarDate } from '../../domain/calendar-date';

/**
 * Valida datas de calendário 'YYYY-MM-DD' que existam de verdade.
 * O @IsDateString do class-validator aceita '2025-02-30' e datas com horário; aqui não.
 */
export function IsCalendarDate(options?: ValidationOptions): PropertyDecorator {
  return (target: object, propertyName: string | symbol) => {
    registerDecorator({
      name: 'isCalendarDate',
      target: target.constructor,
      propertyName: propertyName.toString(),
      options: {
        message: `${propertyName.toString()} deve ser uma data válida no formato AAAA-MM-DD`,
        ...options,
      },
      validator: { validate: (value: unknown) => isValidCalendarDate(value) },
    });
  };
}
