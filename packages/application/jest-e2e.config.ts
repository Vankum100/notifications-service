module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  globalSetup: '<rootDir>/test/lib/setup/jest.global-setup.ts',
  globalTeardown: '<rootDir>/test/lib/setup/jest.global-teardown.ts',
  testMatch: ['**/*.int-test.ts'],
  transform: {
    '^.+\\.(ts|tsx)$': 'ts-jest',
  },
};
