import { defineConfig, devices } from '@playwright/test';

// Browser smoke tests. Starts the API (with an in-memory database) and the Vite dev server.
export default defineConfig({
  testDir: './e2e',
  timeout: 30_000,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list']],
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: [
    {
      command: 'npm run start -w server',
      url: 'http://localhost:4000/api/health',
      env: { MONGODB_URI: 'memory', PORT: '4000', NODE_ENV: 'production', LOG_LEVEL: 'warn' },
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
    },
    {
      command: 'npm run dev -w client',
      url: 'http://localhost:5173',
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
    },
  ],
});
