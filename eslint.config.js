// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const prettierConfig = require('eslint-config-prettier/flat');

// A component folder's index.ts is its public surface (src/components/GUIDELINES.md#a-components-folder-and-its-index).
const componentImportPatterns = [
  {
    regex: '^@/components/[^/]+/.+',
    message: "Import a shared component through its folder's index: '@/components/<Name>'.",
  },
  {
    regex: '^\\.(/(index)?)?$',
    message:
      "Inside a component folder, import the file itself ('./Icon'), not the folder's own index: that makes an import cycle.",
  },
];

// Test code (the fake client and its data) stays out of the app (docs/TESTING.md#conventions).
const testCodePattern = {
  regex: '^(@test/|(\\.\\./)+test/)',
  message: 'App code must not import test code from test/; only test files may.',
};

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*'],
  },
  {
    rules: {
      'no-restricted-imports': ['error', { patterns: [...componentImportPatterns, testCodePattern] }],
    },
  },
  {
    // Test files may import the shared test code; the component rules still apply.
    files: ['**/*.test.ts', '**/*.test.tsx', 'test/**'],
    rules: {
      'no-restricted-imports': ['error', { patterns: componentImportPatterns }],
      // jest.mock factories run before imports, so they load modules with require.
      '@typescript-eslint/no-require-imports': 'off',
    },
  },
  // Last, so it turns off every style rule above that would argue with Prettier. Prettier formats; ESLint finds bugs.
  prettierConfig,
]);
