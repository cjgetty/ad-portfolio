import { defineConfig, devices } from '@playwright/test';

const baseURL = 'http://127.0.0.1:4325';

export default defineConfig({
  testDir: './tests',
  use: {
    baseURL,
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'mobile', use: { ...devices['Pixel 7'], viewport: { width: 390, height: 844 } } },
  ],
  webServer: {
    command: 'npm run build && npm run preview -- --ignore-lock --host 127.0.0.1 --port 4325',
    url: baseURL,
    timeout: 120_000,
  },
});
