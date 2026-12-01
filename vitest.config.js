import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    projects: [
      {
        test: {
          name: 'unit',
          environment: 'jsdom',
          include: ['tests/unit/**/*.test.js', 'tests/integration/mock/**/*.test.js'],
        },
      },
      {
        test: {
          name: 'sql',
          environment: 'node',
          include: ['tests/sql/**/*.test.js'],
          testTimeout: 30000,
          hookTimeout: 60000,
        },
      },
      {
        test: {
          name: 'live',
          environment: 'node',
          include: ['tests/integration/live/**/*.test.js'],
          testTimeout: 20000,
        },
      },
    ],
  },
});
