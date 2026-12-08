// Browser tests: build dist/, serve it with scripts/serve.mjs (Pages-like) and
// run e2e/*.spec.mjs at an iPhone-size 390 × 844 viewport and on desktop 1280 × 800.
import { defineConfig, devices } from '@playwright/test';

const PORT = Number.parseInt(process.env.E2E_PORT ?? '4173', 10);
const HOST = '127.0.0.1';
const baseURL = `http://${HOST}:${PORT}`;

export default defineConfig({
  testDir: 'e2e',
  testMatch: '**/*.spec.mjs',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: 0,
  reporter: process.env.CI ? 'line' : 'list',
  use: { baseURL, trace: 'retain-on-failure' },
  projects: [
    {
      name: 'mobile-390',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 390, height: 844 },
        deviceScaleFactor: 3,
        isMobile: true,
        hasTouch: true,
      },
    },
    {
      name: 'desktop',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } },
    },
  ],
  webServer: {
    command: 'npm run build && node scripts/serve.mjs',
    url: `${baseURL}/`,
    env: { PORT: String(PORT), HOST },
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
