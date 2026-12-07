module.exports = {
  preset: 'jest-expo',
  // Until the suite in docs/TESTING.md lands, an empty run passes. Remove this with the first tests.
  passWithNoTests: true,
  setupFiles: ['<rootDir>/jest.setup.js'],
  testPathIgnorePatterns: ['/node_modules/', '\\.typecheck\\.ts$', '\\.helper\\.ts$'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
    // Jest resolves Lucide's ESM build (.mjs), which it doesn't transform; use its CommonJS build.
    '^lucide-react-native$': '<rootDir>/node_modules/lucide-react-native/dist/cjs/lucide-react-native.js',
  },
};
