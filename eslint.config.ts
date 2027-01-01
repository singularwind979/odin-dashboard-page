import globals from 'globals';
import tseslint from 'typescript-eslint';
import eslintConfigPrettier from 'eslint-config-prettier';
import {defineConfig} from 'eslint/config';

export default defineConfig([
  {
    ignores: ['dist/**', 'node_modules/**'],
  },
  // Core Google rules for both JS and TS files
  {
    files: ['**/*.{js,mjs,cjs,ts}'],
    languageOptions: {
      parser: tseslint.parser,
      globals: {
        ...globals.browser,
        ...globals.node,
      },
    },
    plugins: {
      '@typescript-eslint': tseslint.plugin,
    },
    rules: {
      // 1. Variable Declarations (Google JS/TS §5.1)
      'no-var': 'error',
      'prefer-const': 'error',
      'one-var': ['error', 'never'],

      // 2. Arrays & Objects (Google JS/TS §5.2 - §5.3)
      'no-array-constructor': 'error',
      'no-object-constructor': 'error',
      'object-shorthand': ['error', 'always'],

      // 3. Functions & Arrows (Google JS/TS §5.5)
      'prefer-arrow-callback': 'error',
      'prefer-rest-params': 'error',
      'prefer-spread': 'error',
      'no-new-func': 'error',
      'no-param-reassign': 'error',

      // 4. Control Structures & Equality (Google JS/TS §5.8)
      curly: ['error', 'multi-line'],
      eqeqeq: ['error', 'always', {null: 'ignore'}],
      'no-fallthrough': 'error',

      // 5. Error Handling & Safety (Google JS/TS §5.9)
      'no-throw-literal': 'error',
      'no-eval': 'error',
      'no-implied-eval': 'error',
      'no-with': 'error',
      'no-debugger': 'error',

      // 6. Naming Conventions (Google JS/TS §6)
      '@typescript-eslint/naming-convention': [
        'error',
        {
          selector: 'default',
          format: ['camelCase'],
          leadingUnderscore: 'allow',
        },
        {
          selector: 'variable',
          format: ['camelCase', 'UPPER_CASE'],
          leadingUnderscore: 'allow',
        },
        {
          selector: 'typeLike',
          format: ['PascalCase'],
        },
        {
          selector: 'objectLiteralProperty',
          modifiers: ['requiresQuotes'],
          format: null,
        },
      ],
      '@typescript-eslint/no-unused-vars': ['warn', {argsIgnorePattern: '^_'}],

      // 7. Composition over Classes
      'no-restricted-syntax': [
        'error',
        {
          selector: 'ClassDeclaration',
          message: 'Use factory functions and composition instead of classes.',
        },
        {
          selector: 'ClassExpression',
          message: 'Use factory functions and composition instead of classes.',
        },
      ],
    },
  },
  // TypeScript-only Google rules (Google TS §4)
  {
    files: ['**/*.ts'],
    rules: {
      '@typescript-eslint/array-type': ['error', {default: 'array-simple'}],
      '@typescript-eslint/consistent-type-definitions': ['error', 'type'],
      '@typescript-eslint/consistent-type-assertions': [
        'error',
        {assertionStyle: 'as'},
      ],
      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/no-namespace': 'error',
    },
  },
  // Type-aware rules for project sources
  {
    files: ['src/**/*.ts'],
    languageOptions: {
      parser: tseslint.parser,
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      '@typescript-eslint/switch-exhaustiveness-check': 'error',
    },
  },
  // Keep last: turns off any ESLint rule that clashes with Prettier
  eslintConfigPrettier,
]);
