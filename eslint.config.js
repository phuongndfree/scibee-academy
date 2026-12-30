import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import reactHooks from 'eslint-plugin-react-hooks';

export default tseslint.config(
  {
    ignores: [
      'dist/**',
      'node_modules/**',
      'src/lib/database.generated.ts',
      'supabase/functions/**',
      'playwright-report/**',
      'test-results/**',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['src/**/*.{ts,tsx}', 'api/**/*.ts'],
    plugins: {
      'react-hooks': reactHooks,
    },
    rules: {
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    },
  },
  {
    // Rule A: Pure Domain Layer — ZERO React, ZERO Supabase, ZERO UI/Lib imports
    files: ['src/domain/**/*.ts'],
    ignores: ['src/domain/__tests__/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            { name: 'react', message: 'src/domain/ must stay pure TypeScript (no React).' },
            { name: 'react-dom', message: 'src/domain/ must stay pure TypeScript (no React DOM).' },
            { name: '@supabase/supabase-js', message: 'src/domain/ must stay pure TypeScript (no Supabase).' },
          ],
          patterns: [
            { group: ['../lib/*', '../components/*', '../features/*'], message: 'src/domain/ cannot import from lib/components/features.' },
          ],
        },
      ],
    },
  },
  {
    // Rule B: UI Components & Features — route ALL DB/Auth calls through src/lib/*Service.ts or storage.ts
    files: ['src/components/**/*.{ts,tsx}', 'src/features/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            { name: '@supabase/supabase-js', message: 'UI must not import Supabase SDK directly. Use src/lib/*Service.ts.' },
          ],
          patterns: [
            { group: ['**/lib/supabase', '**/lib/supabase.*'], message: 'UI must not import supabase client directly. Use src/lib/*Service.ts or src/lib/storage.ts.' },
          ],
        },
      ],
    },
  }
);
