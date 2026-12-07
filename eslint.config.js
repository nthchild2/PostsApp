// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const prettierConfig = require('eslint-config-prettier/flat');

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*'],
  },
  {
    // A component folder's index.ts is its public surface (src/components/GUIDELINES.md#a-components-folder-and-its-index).
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              regex: '^@/components/[^/]+/.+',
              message: "Import a shared component through its folder's index: '@/components/<Name>'.",
            },
            {
              regex: '^\\.(/(index)?)?$',
              message:
                "Inside a component folder, import the file itself ('./Icon'), not the folder's own index: that makes an import cycle.",
            },
          ],
        },
      ],
    },
  },
  // Last, so it turns off every style rule above that would argue with Prettier. Prettier formats; ESLint finds bugs.
  prettierConfig,
]);
