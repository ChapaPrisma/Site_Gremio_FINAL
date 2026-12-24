import type { Page } from '@playwright/test';

// Responde a uma tabela do Supabase com as linhas dadas, no lugar do banco.
export function mockTable(page: Page, table: string, rows: unknown[]) {
  return page.route(`**/rest/v1/${table}?*`, (route) =>
    route.fulfill({
      contentType: 'application/json',
      headers: { 'Access-Control-Allow-Origin': '*' },
      body: JSON.stringify(rows),
    }),
  );
}
