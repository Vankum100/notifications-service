module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  testMatch: ['**/*.test.ts'],
  testPathIgnorePatterns: ['/node_modules/', '/test/specs/'],
  transform: {
    '^.+\\.(ts|tsx)$': 'ts-jest',
  },
};
