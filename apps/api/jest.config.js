/** Testes unitários: domínio puro e casos de uso com portas em memória. */
module.exports = {
  moduleFileExtensions: ['js', 'json', 'ts'],
  rootDir: 'src',
  testRegex: '.*\\.spec\\.ts$',
  transform: { '^.+\\.ts$': 'ts-jest' },
  collectCoverageFrom: ['**/*.ts', '!**/*.module.ts', '!main.ts', '!**/dto/**'],
  coverageDirectory: '../coverage',
  testEnvironment: 'node',
};
