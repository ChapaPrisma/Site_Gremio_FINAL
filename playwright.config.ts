import { defineConfig, devices } from '@playwright/test';

// Testes do site no navegador. Rode `npm run build:web` e depois `npm run test:web`.
// Os prints ficam em screenshots/web/.
// E2E_PORT: para rodar testes de cópias diferentes do repositório ao mesmo tempo sem uma usar o
// servidor da outra (localmente, um servidor já aberto na porta é reaproveitado).
const port = Number(process.env.E2E_PORT ?? 4173);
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
