import { expect, test } from '@playwright/test';

// Páginas institucionais. Os textos (O Grêmio, Festas, esportes e cultura, Contato...) ficam em
// public.pages e são testados pelo fluxo do guia em web.spec.ts; aqui fica o que está no código.

test('início: diz o que é o Grêmio, também sem internet', async ({ page, context }) => {
  // A frase está no código da tela, não no banco: aparece mesmo com o Supabase fora do ar.
  await context.route('**/rest/v1/**', (route) => route.abort());
  await page.goto('');
  await expect(
    page.getByText('O Grêmio Politécnico representa os alunos da Escola Politécnica da USP.'),
  ).toBeVisible();
});
