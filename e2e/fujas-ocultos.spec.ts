import { expect, test } from '@playwright/test';

import { SHOW_FUJAS } from '../src/constants/flags';

// Com o Fuja oculto (src/constants/flags.ts), nada no site leva a ele nem o menciona.
test.skip(SHOW_FUJAS, 'O Fuja está no ar.');

for (const path of [
  '',
  'guide',
  'guide/first-steps',
  'guide/features',
  'guide/disciplines/MAT2454',
]) {
  test(`fuja oculto: "/${path}" não menciona o Fuja nem tem link para ele`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await page.waitForLoadState('networkidle');
    await expect(page.locator('a[href*="fujas"]')).toHaveCount(0);
    await expect(page.locator('body')).not.toContainText(/fuja/i);
  });
}

for (const path of ['fujas', 'fujas/calculo-2', 'fujas/calculo-2/p2']) {
  test(`fuja oculto: /${path} mostra a página de não encontrada`, async ({ page }) => {
    await page.goto(path);
    await expect(
      page.getByRole('heading', { level: 1, name: 'Página não encontrada' }),
    ).toBeVisible();
    await expect(page.locator('body')).not.toContainText(/fuja/i);
  });
}
