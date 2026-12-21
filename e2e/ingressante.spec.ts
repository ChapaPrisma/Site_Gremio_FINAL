/// <reference types="node" />
// Tipos do Node (vêm com as dependências do Playwright e do Expo) para ler as migrações do disco.
import { readdirSync, readFileSync } from 'node:fs';

import { expect, test } from '@playwright/test';

import { parseMarkdown } from '../src/lib/markdown';
import { poliBuildings, walkLabel } from '../src/lib/poli-buildings';

// Ingressante e cursos: o Manual do bixo, "Onde fica cada engenharia" e os textos das páginas de
// curso e de Bixos e bixetes. Os textos estão numa migração ainda não aplicada, então são
// conferidos lendo o próprio arquivo, sem banco.

const migrations = 'supabase/migrations';
const coursesMigration = `${migrations}/20261221184416_cursos_e_bixos_e_bixetes.sql`;

test.describe('textos das migrações', () => {
  // Rotas de src/app/ que os textos podem citar, além das páginas do guia.
  const routes = [
    '/menu',
    '/fujas',
    '/agenda',
    '/guide',
    '/guide/buses',
    '/guide/buildings',
    '/guide/first-steps',
  ];

  test('todo link interno dos textos leva a uma página ou rota que existe', () => {
    const sql = readdirSync(migrations)
      .filter((file) => file.endsWith('.sql'))
      .map((file) => readFileSync(`${migrations}/${file}`, 'utf8'))
      .join('\n');
    // Os slugs criados em qualquer migração: a primeira coluna de cada linha de pages.
    const slugs = new Set(
      Array.from(sql.matchAll(/^\('([a-z0-9-]+)', (?:'[a-z0-9-]+'|null), \d+,/gm), (m) => m[1]),
    );
    const bodies = Array.from(sql.matchAll(/\$md\$([\s\S]*?)\$md\$/g), (m) => m[1]);
    expect(bodies.length).toBeGreaterThan(20);

    const broken: string[] = [];
    for (const body of bodies) {
      for (const block of parseMarkdown(body)) {
        const inlines = block.type === 'list' ? block.items.flat() : block.content;
        for (const inline of inlines) {
          if (inline.type !== 'link' || !inline.href.startsWith('/')) continue;
          const slug = /^\/guide\/([a-z0-9-]+)$/.exec(inline.href)?.[1];
          if (routes.includes(inline.href) || (slug && slugs.has(slug))) continue;
          broken.push(inline.href);
        }
      }
    }
    expect(broken).toEqual([]);
  });

  test('11 páginas de curso, filhas de cursos, e Bixos e bixetes em tradições', () => {
    const sql = readFileSync(coursesMigration, 'utf8');
    const rows = Array.from(sql.matchAll(/^\('([a-z0-9-]+)', '([a-z]+)', (\d+),/gm));
    expect(rows.filter((m) => m[2] === 'cursos')).toHaveLength(11);
    expect(rows.find((m) => m[1] === 'bixos-e-bixetes')?.[2]).toBe('tradicoes');
    // Não sobrescreve nada que já exista.
    expect(sql).toContain('on conflict (slug) do nothing');
    expect(sql).not.toMatch(/do update/);
  });
});

test.describe('manual do bixo', () => {
  test('a marca de visto fica no aparelho e funciona sem internet', async ({ page, context }) => {
    // A tela não lê o banco: com o Supabase fora do ar, tudo funciona.
    await context.route('**/rest/v1/**', (route) => route.abort());
    await page.goto('guide/first-steps');
    await expect(page.getByRole('heading', { level: 1, name: 'Manual do bixo' })).toBeVisible();
    // src/lib/first-steps.ts usa o armazenamento do aparelho, que não abre fora do app: o total
    // de passos vem da própria tela.
    const total = await page.getByRole('checkbox').count();
    expect(total).toBeGreaterThan(5);
    await expect(page.getByText(`0 de ${total} passos vistos neste aparelho.`)).toBeVisible();

    const box = page.getByRole('checkbox', { name: 'Já vi: Veja onde comer' });
    await box.click();
    await expect(box).toHaveAttribute('aria-checked', 'true');
    // Desmarcar e marcar de novo não repete o passo.
    await box.click();
    await expect(page.getByText(`0 de ${total} passos vistos neste aparelho.`)).toBeVisible();
    await box.click();
    await expect(page.getByText(`1 de ${total} passos vistos neste aparelho.`)).toBeVisible();

    await page.reload();
    await expect(page.getByRole('checkbox', { name: 'Já vi: Veja onde comer' })).toHaveAttribute(
      'aria-checked',
      'true',
    );

    // Abrir o link de um passo também marca o passo.
    await page.getByRole('link', { name: 'Agenda', exact: true }).last().click();
    await expect(page).toHaveURL(/\/agenda$/);
    await page.goto('guide/first-steps');
    await expect(page.getByRole('checkbox', { name: 'Já vi: Anote as datas' })).toHaveAttribute(
      'aria-checked',
      'true',
    );
  });

  test('o Início leva ao manual', async ({ page }) => {
    await page.goto('');
    await page.getByRole('link', { name: 'Manual do bixo' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Manual do bixo' })).toBeVisible();
  });
});

test.describe('onde fica cada engenharia', () => {
  test('prédios em ordem de tempo a pé', () => {
    const minutes = poliBuildings.map((building) => building.walkMinutes);
    expect(minutes).toEqual([...minutes].sort((a, b) => a - b));
    expect(walkLabel(poliBuildings.at(-1)!)).toBe('16 min a pé, com uns 30 m de subida');
  });

  test('mapa, lista com os minutos e toque num prédio, sem internet', async ({ page, context }) => {
    await context.route('**/rest/v1/**', (route) => route.abort());
    await page.goto('guide/buildings');
    await expect(
      page.getByRole('heading', { level: 1, name: 'Onde fica cada engenharia' }),
    ).toBeVisible();
    await expect(page.getByRole('img', { name: /prédios de cada curso/ })).toBeVisible();
    await expect(page.getByRole('link', { name: 'colaboradores do OpenStreetMap' })).toBeVisible();
    await expect(page.getByText('16 min a pé, com uns 30 m de subida.')).toBeVisible();

    await page.getByLabel('Química: 16 min a pé, com uns 30 m de subida', { exact: true }).click();
    await expect(page.getByText('Química: 16 min a pé, com uns 30 m de subida')).toBeVisible();
  });
});
