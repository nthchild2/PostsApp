module.exports = {
  preset: 'jest-expo',
  setupFiles: ['<rootDir>/jest.setup.js'],
  testPathIgnorePatterns: ['/node_modules/', '\\.typecheck\\.ts$', '\\.helper\\.ts$'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
    // Shared test code (the fake client and its data), outside src/ so the app never imports it.
    '^@test/(.*)$': '<rootDir>/test/$1',
    // Jest resolves Lucide's ESM build (.mjs), which it doesn't transform; use its CommonJS build.
    '^lucide-react-native$': '<rootDir>/node_modules/lucide-react-native/dist/cjs/lucide-react-native.js',
  },
};
