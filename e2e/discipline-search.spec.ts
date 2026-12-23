import { expect, test } from '@playwright/test';

import { buildSearchIndex, normalize, searchDisciplines } from '../src/lib/discipline-search';
import names from './fixtures/discipline-names.json';

// A busca de disciplinas, sem navegador: é lógica pura. Os casos vêm do teste do site antigo
// (ferramentas/testar-busca.mjs). O catálogo é uma cópia do catálogo da Poli no JupiterWeb
// (sigla e nome, 1678 disciplinas), para os resultados não mudarem quando o catálogo mudar.

const index = buildSearchIndex(
  (names as [string, string][]).map(([code, name]) => ({ code, name })),
);
const codes = (query: string, limit = 8) =>
  searchDisciplines(index, query, limit).map((d) => d.code);
const show = (query: string) =>
  searchDisciplines(index, query, 5)
    .map((d) => `${d.code} ${d.name}`)
    .join(' | ');

test('busca: normaliza acentos, romanos e números', () => {
  expect(normalize('Cálculo Diferencial II')).toBe('calculo diferencial ii');
  expect(normalize('MAT2453')).toBe('mat 2453');
});

const cases: [string, string][] = [
  ['MAT2453', 'MAT2453'],
  ['mat2453', 'MAT2453'],
  ['calculo 1', 'MAT2453'],
  ['Cálculo I', 'MAT2453'],
  ['calculo diferencial e integral i', 'MAT2453'],
  ['calc 2', 'MAT2454'],
  ['calcuo 2', 'MAT2454'],
  ['cálculo II', 'MAT2454'],
  ['fisica 1', '4323101'],
  ['física II', '4323102'],
  ['fis 1', '4323101'],
  ['mecanica 1', 'PME3100'],
  ['mecânica I', 'PME3100'],
  ['mecanca 1', 'PME3100'],
  ['quimica geral', 'QFL2131'],
  ['estatistica', 'PRO3200'],
];

for (const [query, code] of cases) {
  test(`busca: "${query}" traz ${code} entre os 3 primeiros`, () => {
    expect(codes(query, 3), show(query)).toContain(code);
  });
}

test('busca: número nunca se confunde ("calculo 2" não traz Cálculo I primeiro)', () => {
  expect(codes('calculo 2')[0], show('calculo 2')).not.toBe('MAT2453');
});

test('busca: prefixo de código traz só aquele departamento', () => {
  expect(
    codes('pme').every((code) => code.startsWith('PME')),
    show('pme'),
  ).toBe(true);
  expect(
    codes('4323').every((code) => code.startsWith('4323')),
    show('4323'),
  ).toBe(true);
});

test('busca: texto sem sentido não traz nada', () => {
  expect(codes('xqzwv')).toEqual([]);
  expect(codes('   ')).toEqual([]);
});

const nicknameCases: [string, string][] = [
  ['algelin', 'algebra linear'],
  ['resmat', 'resistencia'],
  ['mecflu', 'fluidos'],
  ['termo', 'termodinamica'],
  ['eletromag', 'eletromagnet'],
  // Apelido escrito separado. O site antigo só juntava as palavras quando a primeira, sozinha,
  // não era apelido; aqui, junta sempre que o texto inteiro, sem espaços, é um apelido.
  ['mec flu', 'fluidos'],
  ['res mat', 'resistencia'],
];

for (const [query, term] of nicknameCases) {
  test(`busca: apelido "${query}"`, () => {
    const first = searchDisciplines(index, query, 5)[0];
    expect(first && normalize(first.name), show(query)).toContain(term);
  });
}

test('busca: rápida (menos de 8 ms por busca)', () => {
  const queries = ['calc 2', 'mecanica', 'algelin', 'pme31', 'fisica experimental'];
  const start = performance.now();
  for (let i = 0; i < 1000; i++) searchDisciplines(index, queries[i % queries.length], 8);
  expect((performance.now() - start) / 1000).toBeLessThan(8);
});
