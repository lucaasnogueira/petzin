import { NotFoundException } from '@nestjs/common';
import { BusinessRuleError, ConflictError, NotFoundError } from '../domain/domain.errors';
import { toProblem } from './problem-mapper';

describe('toProblem', () => {
  it.each([
    [new NotFoundError('PET', 1), 404, 'PET_NOT_FOUND'],
    [new ConflictError('HOTEL_FULL', 'x'), 409, 'HOTEL_FULL'],
    [new BusinessRuleError('STAY_TOO_LONG', 'x'), 422, 'STAY_TOO_LONG'],
    [new NotFoundException(), 404, 'ROUTE_NOT_FOUND'],
  ])('traduz %p', (error, status, code) => {
    expect(toProblem(error)).toMatchObject({ status, code });
  });

  it.each([
    ['23P01', 409, 'SCHEDULE_CONFLICT'],
    ['23502', 422, 'INTEGRITY_RULE_VIOLATION'],
    ['22003', 422, 'VALUE_OUT_OF_RANGE'],
    ['40P01', 409, 'CONCURRENT_UPDATE'],
  ])('traduz o SQLSTATE %s embrulhado pelo Drizzle', (pgCode, status, code) => {
    const error = new Error('Failed query', { cause: { code: pgCode } });
    expect(toProblem(error)).toMatchObject({ status, code });
  });

  it('não vaza detalhes de um erro inesperado', () => {
    const problem = toProblem(new Error('senha do banco: 123'));
    expect(problem).toMatchObject({ status: 500, code: 'INTERNAL_ERROR' });
    expect(problem.detail).not.toContain('senha');
  });
});
