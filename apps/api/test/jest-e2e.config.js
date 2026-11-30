/**
 * Testes e2e: sobem a aplicação Nest inteira contra um PostgreSQL real (banco petzin_test),
 * porque as garantias mais importantes (EXCLUDE constraint, FKs compostas, trigger,
 * concorrência) só existem no banco e não podem ser simuladas com mocks.
 */
module.exports = {
  moduleFileExtensions: ['js', 'json', 'ts'],
  rootDir: '..',
  testRegex: 'test/.*\\.e2e-spec\\.ts$',
  transform: { '^.+\\.ts$': 'ts-jest' },
  testEnvironment: 'node',
  setupFiles: ['<rootDir>/test/support/env.ts'],
  globalSetup: '<rootDir>/test/support/global-setup.ts',
  testTimeout: 30000,
};
