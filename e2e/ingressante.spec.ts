/// <reference types="node" />
// Tipos do Node (vêm com as dependências do Playwright e do Expo) para ler as migrações do disco.
import { readdirSync, readFileSync } from 'node:fs';

import { expect, test } from '@playwright/test';

import {
  firstSteps,
  markStep,
  mergeSeenSteps,
  parseSeenSteps,
  progressLabel,
  seenStepsKey,
} from '../src/lib/first-steps';
import { parseMarkdown } from '../src/lib/markdown';
import { unionSlugs } from '../src/lib/tools';
import { poliBuildings, walkLabel } from '../src/lib/poli-buildings';

// Ingressante e cursos: o Manual do bixo, "Onde fica cada engenharia" e os textos das páginas de
// curso e de Bixos e bixetes. Os textos estão numa migração ainda não aplicada, então são
// conferidos lendo o próprio arquivo, sem banco.

const migrations = 'supabase/migrations';
const coursesMigration = `${migrations}/20261221184416_cursos_e_bixos_e_bixetes.sql`;

test.describe('textos das migrações', () => {
  // Rotas de src/app/ que os textos podem citar, além das páginas do guia.
  // As telas do Guia saem da própria pasta de rotas, para uma tela nova não exigir mexer aqui.
  const screens = (area: string) =>
    readdirSync(`src/app/${area}`)
      .filter((file) => /^[a-z0-9-]+\.tsx$/.test(file) && file !== 'index.tsx')
      .map((file) => `/${area}/${file.replace(/\.tsx$/, '')}`);
  const routes = [
    ...['/menu', '/fujas', '/agenda', '/guide', '/union'],
    ...screens('guide'),
    ...screens('union'),
    ...unionSlugs.map((slug) => `/union/${slug}`),
  ];

  test('todo link interno dos textos e do Manual do bixo leva a uma página ou rota que existe', () => {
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

    const hrefs: string[] = [];
    for (const body of bodies) {
      for (const block of parseMarkdown(body)) {
        const inlines = block.type === 'list' ? block.items.flat() : block.content;
        for (const inline of inlines) {
          if (inline.type === 'link' && inline.href.startsWith('/')) hrefs.push(inline.href);
        }
      }
    }
    // O tipo de rota aceita qualquer slug em /guide/[slug]: só esta conferência pega um erro de
    // digitação nos links do manual.
    for (const step of firstSteps) {
      for (const link of step.links) hrefs.push(String(link.href));
    }

    const broken = hrefs.filter((href) => {
      const slug = /^\/guide\/([a-z0-9-]+)$/.exec(href)?.[1];
      return !routes.includes(href) && !(slug && slugs.has(slug));
    });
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
  test('marcar, desmarcar e juntar o que foi lido com o que foi tocado', () => {
    let seen = markStep([], 'food', true);
    seen = markStep(seen, 'food', true);
    expect(seen).toEqual(['food']);
    expect(markStep(seen, 'food', false)).toEqual([]);
    expect(progressLabel(seen)).toBe(`1 de ${firstSteps.length} passos vistos neste aparelho.`);
    expect(progressLabel(firstSteps.map((step) => step.id))).toBe(
      `Você viu os ${firstSteps.length} passos.`,
    );
    // Um toque antes de a leitura terminar não apaga o que estava guardado.
    expect(mergeSeenSteps(['papers', 'food'], ['food', 'dates'])).toEqual([
      'papers',
      'food',
      'dates',
    ]);
    expect(parseSeenSteps('["papers", 3]')).toEqual(['papers']);
    expect(parseSeenSteps('não é json')).toEqual([]);
    expect(parseSeenSteps(null)).toEqual([]);
  });

  test('marcar um passo não apaga os vistos em outra visita', async ({ page }) => {
    await page.addInitScript(
      ([key, value]) => {
        if (!sessionStorage.getItem('seeded')) {
          localStorage.setItem(key, value);
          sessionStorage.setItem('seeded', '1');
        }
      },
      [seenStepsKey, JSON.stringify(['papers'])],
    );
    await page.goto('guide/first-steps');
    const papers = page.getByRole('checkbox', { name: 'Já vi: Resolva a papelada' });
    await expect(papers).toHaveAttribute('aria-checked', 'true');
    await page.getByRole('checkbox', { name: 'Já vi: Veja onde comer' }).click();
    await page.reload();
    await expect(papers).toHaveAttribute('aria-checked', 'true');
    await expect(page.getByRole('checkbox', { name: 'Já vi: Veja onde comer' })).toHaveAttribute(
      'aria-checked',
      'true',
    );
  });

  test('a marca de visto fica no aparelho e funciona sem internet', async ({ page, context }) => {
    // A tela não lê o banco: com o Supabase fora do ar, tudo funciona.
    await context.route('**/rest/v1/**', (route) => route.abort());
    await page.goto('guide/first-steps');
    await expect(page.getByRole('heading', { level: 1, name: 'Manual do bixo' })).toBeVisible();
    const total = firstSteps.length;
    await expect(page.getByRole('checkbox')).toHaveCount(total);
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
    await page.getByRole('main').getByRole('link', { name: 'Agenda', exact: true }).click();
    await expect(page).toHaveURL(/\/agenda$/);
    await page.goto('guide/first-steps');
    await expect(page.getByRole('checkbox', { name: 'Já vi: Anote as datas' })).toHaveAttribute(
      'aria-checked',
      'true',
    );
  });

  test('o Início leva ao manual', async ({ page }) => {
    await page.goto('');
    await page.getByRole('main').getByRole('link', { name: 'Manual do bixo' }).click();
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
