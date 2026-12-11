import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    // Dummy values so the env validation passes. Tests never touch a real database.
    env: {
      NODE_ENV: 'test',
      PORT: '5000',
      DB_HOST: 'localhost',
      DB_PORT: '5432',
      DB_NAME: 'todo_db_test',
      DB_USER: 'postgres',
      DB_PASSWORD: 'test',
      DB_SSL: 'false',
    },
  },
});
