const { createCjsPreset } = require('jest-preset-angular/presets');

module.exports = {
  ...createCjsPreset(),
  clearMocks: true,
  collectCoverageFrom: [
    'src/app/**/*.ts',
    '!src/app/**/*.spec.ts',
    '!src/app/**/index.ts',
    '!src/app/app.config.ts',
    '!src/app/app.routes.ts',
    '!src/app/presentation/pages/pages.routes.ts',
    '!src/app/application/**/contracts/**/*.ts',
    '!src/app/domain/enum/**/*.ts',
    '!src/app/domain/interfaces/**/*.ts',
    '!src/app/domain/types/**/*.ts',
    '!src/app/infrastructure/data-ioc/**/*.ts',
  ],
  coverageDirectory: 'coverage',
  coverageProvider: 'v8',
  coverageThreshold: {
    global: {
      branches: 90,
      functions: 90,
      lines: 90,
      statements: 90,
    },
  },
  moduleNameMapper: {
    '^@application$': '<rootDir>/src/app/application/index.ts',
    '^@domain$': '<rootDir>/src/app/domain/index.ts',
    '^@environment$': '<rootDir>/src/environment/index.ts',
    '^@infrastructure$': '<rootDir>/src/app/infrastructure/index.ts',
    '^@presentation$': '<rootDir>/src/app/presentation/index.ts',
  },
  testEnvironment: 'jsdom',
  testMatch: ['<rootDir>/src/**/*.spec.ts'],
  setupFilesAfterEnv: ['<rootDir>/setup-jest.ts'],
};
