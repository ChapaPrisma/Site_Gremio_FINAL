import { expect, test } from '@playwright/test';

import { parseInline, parseMarkdown } from '../src/lib/markdown';

// O leitor de Markdown das páginas de conteúdo, sem navegador: é lógica pura.

test('markdown: seções, parágrafos, listas, negrito e links', () => {
  const blocks = parseMarkdown(
    'Linha 1\nlinha 2\n\n# Vira h2\n### Sub\n- **Central**: perto\n- [Cardápio](/menu) aqui\n  continua\nDepois',
  );
  expect(blocks).toEqual([
    { type: 'paragraph', content: [{ type: 'text', text: 'Linha 1 linha 2', bold: false }] },
    { type: 'heading', level: 2, content: [{ type: 'text', text: 'Vira h2', bold: false }] },
    { type: 'heading', level: 3, content: [{ type: 'text', text: 'Sub', bold: false }] },
    {
      type: 'list',
      items: [
        [
          { type: 'text', text: 'Central', bold: true },
          { type: 'text', text: ': perto', bold: false },
        ],
        [
          { type: 'link', text: 'Cardápio', href: '/menu', bold: false },
          { type: 'text', text: ' aqui continua', bold: false },
        ],
      ],
    },
    { type: 'paragraph', content: [{ type: 'text', text: 'Depois', bold: false }] },
  ]);
});

test('markdown: só aceita links web, de e-mail e do próprio site', () => {
  const links = (text: string) =>
    parseInline(text)
      .filter((part) => part.type === 'link')
      .map((part) => (part.type === 'link' ? part.href : ''));
  expect(links('[a](https://usp.br) [b](mailto:x@y.z) [c](/guide)')).toEqual([
    'https://usp.br',
    'mailto:x@y.z',
    '/guide',
  ]);
  // Endereços que rodariam código ou levariam a outro site sem parecer.
  expect(links('[a](javascript:alert(1)) [b](//outro.site) [c](data:text/html,x)')).toEqual([]);
});

test('markdown: marcador [A PREENCHER: ...] fica como texto', () => {
  expect(parseInline('[A PREENCHER: horários]')).toEqual([
    { type: 'text', text: '[A PREENCHER: horários]', bold: false },
  ]);
});
