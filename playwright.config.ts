import { defineConfig, devices } from '@playwright/test';

// Testes do site no navegador. Rode `npm run build:web` e depois `npm run test:web`.
// Os prints ficam em screenshots/web/.
const port = 4173;
const baseURL = `http://localhost:${port}/Site_Gremio_FINAL/`;

export default defineConfig({
  testDir: 'e2e',
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL,
    locale: 'pt-BR',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'node scripts/serve-pages.mjs',
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    env: { PORT: String(port) },
  },
});
