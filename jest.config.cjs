module.exports = {
  testEnvironment: 'jsdom',

  transform: {
    '^.+\\.[jt]sx?$': 'babel-jest',
  },

  // Los archivos .css no se ejecutan en Jest: se reemplazan por un archivo vacío
  moduleNameMapper: {
    '\\.(css)$': '<rootDir>/src/styleMock.cjs',
  },

  setupFilesAfterEnv: [
    '<rootDir>/src/setupTests.js',
  ],

  testMatch: [
    '**/*.test.jsx',
    '**/*.test.js',
  ],

  collectCoverageFrom: [
    'src/**/*.{js,jsx}',
    '!src/main.jsx',
    '!src/store/AuthDemo.jsx',
  ],
};
