// @ts-check
import eslint from '@eslint/js';
import eslintConfigPrettier from 'eslint-config-prettier';
import globals from 'globals';
import tseslint from 'typescript-eslint';

/**
 * Regra de dependência da arquitetura: as setas apontam para dentro
 * (http e infrastructure → application → domain). Violá-la quebra o lint.
 */
const OUTER_LAYERS = ['**/infrastructure/**', '**/http/**', '**/database/**', '**/config/**'];
const OUTER_LIBRARIES = ['drizzle-orm', 'drizzle-orm/**', 'pg', 'express', '@nestjs/swagger'];

const forbidImports = (group, message) => ({
  'no-restricted-imports': ['error', { patterns: [{ group, message }] }],
});

export default tseslint.config(
  { ignores: ['dist/**', 'coverage/**', '*.config.*', 'test/jest-e2e.config.js'] },
  eslint.configs.recommended,
  ...tseslint.configs.recommendedTypeChecked,
  eslintConfigPrettier,
  {
    languageOptions: {
      globals: { ...globals.node, ...globals.jest },
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
  },
  {
    files: ['src/**/domain/**/*.ts'],
    rules: forbidImports(
      [...OUTER_LAYERS, ...OUTER_LIBRARIES, '**/application/**', '@nestjs/**'],
      'O domínio não depende de framework nem de outras camadas.',
    ),
  },
  {
    files: ['src/**/application/**/*.ts'],
    rules: forbidImports(
      [...OUTER_LAYERS, ...OUTER_LIBRARIES],
      'A camada de aplicação conhece apenas o domínio e as próprias portas.',
    ),
  },
  {
    files: ['src/modules/*/http/**/*.ts'],
    rules: forbidImports(
      ['**/infrastructure/**', '**/database/**', 'drizzle-orm', 'drizzle-orm/**', 'pg'],
      'A camada HTTP fala com a aplicação, nunca com o banco.',
    ),
  },
  {
    files: ['test/**/*.ts', 'src/**/*.spec.ts'],
    rules: {
      '@typescript-eslint/no-unsafe-assignment': 'off',
      '@typescript-eslint/no-unsafe-member-access': 'off',
      '@typescript-eslint/no-unsafe-argument': 'off',
      '@typescript-eslint/no-unsafe-call': 'off',
    },
  },
);
