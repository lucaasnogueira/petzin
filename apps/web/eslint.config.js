import js from '@eslint/js';
import eslintConfigPrettier from 'eslint-config-prettier';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import globals from 'globals';
import tseslint from 'typescript-eslint';

const forbidImports = (group, message) => ({
  'no-restricted-imports': ['error', { patterns: [{ group, message }] }],
});

export default tseslint.config(
  { ignores: ['dist'] },
  {
    files: ['src/**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      ...tseslint.configs.recommendedTypeChecked,
      eslintConfigPrettier,
    ],
    languageOptions: {
      globals: globals.browser,
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    plugins: { 'react-hooks': reactHooks, 'react-refresh': reactRefresh },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
    },
  },
  {
    files: ['src/components/**/*.{ts,tsx}', 'src/hooks/**/*.ts'],
    rules: forbidImports(
      ['@/features/**', '@/app/**'],
      'Componentes reutilizáveis não conhecem as features.',
    ),
  },
  {
    files: ['src/api/**/*.ts', 'src/lib/**/*.ts'],
    rules: forbidImports(
      ['@/features/**', '@/app/**', '@/components/**'],
      'api e lib não dependem da interface.',
    ),
  },
  { files: ['src/**/*-columns.tsx'], rules: { 'react-refresh/only-export-components': 'off' } },
);
