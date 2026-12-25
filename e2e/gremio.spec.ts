import { expect, test } from '@playwright/test';

import { demandMailto, demandText, maxTextLength, missingFields } from '../src/lib/demands';
import { mockTable } from './mocks';

// Grêmio e Início: grupos de extensão, serviços no mapa, projetos, Transparência, demandas, mapa de
// problemas e o resumo do Início. As tabelas novas começam vazias (projetos, contas, problemas,
// avisos); onde o teste precisa de linhas, elas são simuladas com valores de teste evidentes.

test.describe('demandas: e-mail montado', () => {
  const demand = {
    kind: 'Proposta' as const,
    topic: 'Esportes' as const,
    title: ' Quadra nova ',
    text: 'Texto de teste.',
  };

  test('assunto e corpo vão no mailto, codificados', () => {
    const url = demandMailto('teste@example.com', demand);
    expect(url.startsWith('mailto:teste@example.com?subject=')).toBe(true);
    const params = new URLSearchParams(url.split('?')[1]);
    expect(params.get('subject')).toBe('[Proposta] Esportes: Quadra nova');
    expect(params.get('body')).toContain('Tipo: Proposta\nAssunto: Esportes\n\nTexto de teste.');
  });

  test('o texto vai no máximo com o limite de caracteres', () => {
    const url = demandMailto('teste@example.com', { ...demand, text: 'ã'.repeat(5000) });
    const body = new URLSearchParams(url.split('?')[1]).get('body') ?? '';
    expect(body.split('ã').length - 1).toBe(maxTextLength);
  });

  test('título e texto são obrigatórios', () => {
    expect(missingFields({ ...demand, title: ' ', text: '' })).toEqual(['title', 'text']);
    expect(missingFields({ ...demand, topic: null })).toEqual(['topic']);
    expect(missingFields(demand)).toEqual([]);
  });
});

test('grupos de extensão: por área, com links, e sem internet mostra a cópia', async ({
  page,
  context,
}) => {
  await page.goto('guide/extension-groups');
  await expect(
    page.getByRole('heading', { level: 2, name: 'Equipes de competição' }),
  ).toBeVisible();
  await expect(page.getByRole('heading', { level: 3, name: 'Projeto Jupiter' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Instagram: Projeto Jupiter' })).toHaveAttribute(
    'href',
    'https://www.instagram.com/projetojupiter/',
  );
  // Áreas na ordem do site antigo.
  const areas = await page.getByRole('heading', { level: 2 }).allTextContents();
  const first = areas.indexOf('Equipes de competição');
  expect(areas[first + 1]).toBe('Tecnologia e estudo');

  await context.route('**/rest/v1/**', (route) => route.abort());
  await page.reload();
  await expect(page.getByRole('heading', { level: 3, name: 'Projeto Jupiter' })).toBeVisible();
  await expect(page.getByText('Sem conexão: mostrando a lista salva')).toBeVisible({
    timeout: 15_000,
  });
});

test('serviços: a página do guia ganha o mapa com o Biênio', async ({ page }) => {
  // O texto da página é simulado, para o teste não mudar quando alguém o editar no banco.
  await mockTable(page, 'pages', [
    {
      slug: 'servicos',
      parent_slug: null,
      title: 'Serviços',
      description: 'Página de teste dos serviços do Grêmio.',
      body: '## Copiadora Politécnica\n\nTexto de teste.',
      updated_at: '2026-12-21T12:00:00Z',
    },
  ]);
  await page.goto('union/servicos');
  await expect(page.getByRole('heading', { level: 1, name: 'Serviços' })).toBeVisible();
  await expect(
    page.getByRole('img', { name: /serviços do Grêmio no prédio do Biênio/ }),
  ).toBeVisible();
  await expect(page.getByText('Serviços do Grêmio', { exact: true }).last()).toBeVisible();
  await expect(
    page.getByRole('heading', { level: 2, name: 'Copiadora Politécnica' }),
  ).toBeVisible();
});

test('projetos: vazio, diz que nada foi publicado', async ({ page }) => {
  await page.goto('union/projects');
  await expect(
    page.getByText('Nenhum projeto com grupos de extensão foi publicado ainda.'),
  ).toBeVisible();
  await expect(page.getByText('Nenhuma parceria com empresa foi publicada ainda.')).toBeVisible();
});

test('projetos: mostra prazo, situação e atualizações', async ({ page }) => {
  await mockTable(page, 'projects', [
    {
      id: 1,
      partner_kind: 'company',
      partner_name: 'Empresa de Teste',
      title: 'Projeto de teste',
      description: 'Descrição de teste.',
      starts_on: '2026-01-01',
      expected_end_on: '2036-12-31',
      status: 'in_progress',
      project_updates: [{ id: 1, posted_on: '2026-02-01', body: 'Atualização de teste.' }],
    },
  ]);
  await page.goto('union/projects');
  await expect(page.getByRole('heading', { level: 3, name: 'Projeto de teste' })).toBeVisible();
  await expect(page.getByText('Em andamento, com Empresa de Teste')).toBeVisible();
  await expect(page.getByText('Início: 01/01/2026 · Término previsto: 31/12/2036')).toBeVisible();
  await expect(page.getByText('01/02/2026:')).toBeVisible();
});

test('projetos: concluído não mostra quanto do prazo passou', async ({ page }) => {
  await mockTable(page, 'projects', [
    {
      id: 2,
      partner_kind: 'extension_group',
      partner_name: null,
      title: 'Projeto concluído de teste',
      description: 'Descrição de teste.',
      starts_on: '2026-01-01',
      expected_end_on: '2036-12-31',
      status: 'done',
      project_updates: [],
    },
  ]);
  await page.goto('union/projects');
  await expect(page.getByText('Concluído', { exact: true })).toBeVisible();
  await expect(page.getByText(/do prazo já passou/)).toHaveCount(0);
});

test('transparência: vazia, sem nenhum valor e sem a dívida', async ({ page }) => {
  await page.goto('union/transparency');
  await expect(page.getByText('Nenhum lançamento foi publicado ainda.')).toBeVisible();
  await expect(page.getByText(/R\$/)).toHaveCount(0);
  // A dívida vai ser perguntada ao usuário: a tela não fala dela.
  await expect(page.getByText(/dívida/i)).toHaveCount(0);
});

test('transparência: saldo, mês a mês e extrato a partir dos lançamentos', async ({ page }) => {
  await mockTable(page, 'ledger_entries', [
    {
      id: 1,
      occurred_on: '2027-01-10',
      kind: 'income',
      amount: '100.10',
      category: 'Eventos',
      description: 'Receita de teste',
    },
    {
      id: 2,
      occurred_on: '2027-01-20',
      kind: 'expense',
      amount: '0.20',
      category: 'Outros',
      description: 'Despesa de teste',
    },
    {
      id: 3,
      occurred_on: '2027-02-05',
      kind: 'expense',
      amount: '50',
      category: 'Estrutura e manutenção',
      description: 'Pagamento de teste',
    },
  ]);
  await page.goto('union/transparency');
  // 100,10 − 0,20 − 50,00 = 49,90, sem erro de arredondamento.
  await expect(page.getByText('Saldo: R$ 49,90')).toBeVisible();
  await expect(page.getByText('Janeiro de 2027')).toBeVisible();
  await expect(page.getByText(/Saldo no fim do mês R\$\s99,90/)).toBeVisible();
  // O extrato começa pelo mais novo.
  const items = page.getByRole('listitem').filter({ hasText: 'Saldo depois' });
  await expect(items.first()).toContainText('Pagamento de teste');
});

test('demandas: sem o e-mail do Grêmio, a mensagem pronta é copiada', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('guide/demands');
  await expect(
    page.getByText('O site não guarda nada do que você escreve.', { exact: false }),
  ).toBeVisible();
  await expect(
    page.getByText('[A PREENCHER: e-mail do Grêmio para demandas]', { exact: false }),
  ).toBeVisible();
  // Sem preencher, nada é copiado e o campo que falta avisa.
  const copy = page.getByRole('button', { name: 'Copiar a mensagem' });
  await copy.click();
  await expect(page.getByText('Escolha um assunto.', { exact: true })).toBeInViewport();
  await expect(page.getByText('Falta um campo: Escolha um assunto.')).toBeVisible();
  await expect(
    page.getByText('Quem lê a mensagem é a diretoria do Grêmio.', { exact: false }),
  ).toBeVisible();
  await expect(
    page.getByText('[A PREENCHER: por quanto tempo o Grêmio guarda os e-mails de demandas]'),
  ).toBeVisible();
  await page.getByLabel('Conte com detalhes').fill('Texto de teste');
  await expect(page.getByText('14 de 1500 caracteres')).toBeVisible();
  // Escolher o tipo troca a seleção.
  await page.getByRole('radio', { name: 'Denúncia' }).click();
  await expect(page.getByRole('radio', { name: 'Denúncia' })).toHaveAttribute(
    'aria-checked',
    'true',
  );

  await page.getByRole('radio', { name: 'Esportes' }).click();
  await page.getByLabel('Título').fill('Título de teste');
  await copy.click();
  await expect(page.getByText('Mensagem copiada.')).toBeVisible();
  // No Windows, a área de transferência devolve \r\n.
  const pasted = await page.evaluate(() => navigator.clipboard.readText());
  expect(pasted.replaceAll('\r\n', '\n')).toBe(
    demandText({
      kind: 'Denúncia',
      topic: 'Esportes',
      title: 'Título de teste',
      text: 'Texto de teste',
    }),
  );
});

test('mapa de problemas: vazio, só com o mapa', async ({ page }) => {
  await page.goto('guide/problems');
  await expect(page.getByText('Nenhum problema registrado ainda.')).toBeVisible();
  await expect(page.getByRole('img', { name: /sem problemas registrados/ })).toBeVisible();
  await expect(
    page.getByText('O registro de problemas ainda não está aberto.', { exact: false }),
  ).toBeVisible();
});

test('mapa de problemas: um registro vira ponto no mapa e linha na lista', async ({ page }) => {
  await mockTable(page, 'campus_problems', [
    {
      id: 1,
      category: 'water',
      body: 'Problema de teste',
      lat: -23.5567,
      lon: -46.7327,
      status: 'forwarded',
      supports: 3,
      created_at: '2027-03-01T15:00:00Z',
    },
  ]);
  await page.goto('guide/problems');
  await expect(page.getByRole('img', { name: /com 1 problemas registrados/ })).toBeVisible();
  await expect(page.getByText(/Levado à diretoria · 3 pessoas também viram/)).toBeVisible();
  await expect(page.getByRole('list', { name: 'Cor de cada categoria' })).toBeVisible();
});

test.describe('início', () => {
  const restaurants = [
    {
      id: 6,
      name: 'Central',
      restaurant_hours: [
        { weekday: 1, meal: 'breakfast', opens_at: '07:00:00', closes_at: '08:30:00' },
        { weekday: 1, meal: 'lunch', opens_at: '11:00:00', closes_at: '14:00:00' },
        { weekday: 1, meal: 'dinner', opens_at: '17:30:00', closes_at: '19:45:00' },
      ],
      menus: [
        { date: '2027-03-01', meal: 'lunch', items: ['Prato de teste'], is_closed: false },
        { date: '2027-03-01', meal: 'dinner', items: ['Jantar de teste'], is_closed: false },
      ],
    },
    {
      id: 7,
      name: 'Prefeitura',
      restaurant_hours: [
        { weekday: 1, meal: 'lunch', opens_at: '11:00:00', closes_at: '14:00:00' },
      ],
      menus: [{ date: '2027-03-01', meal: 'lunch', items: [], is_closed: true }],
    },
  ];

  test('bandejões abertos agora, com o prato, e o que a USP fechou', async ({ page }) => {
    // Segunda-feira, 1º de março de 2027, meio-dia em São Paulo.
    await page.clock.setFixedTime(new Date('2027-03-01T12:00:00-03:00'));
    await mockTable(page, 'restaurants', restaurants);
    await page.goto('guide');
    await expect(page.getByRole('heading', { level: 2, name: 'Bandejões hoje' })).toBeVisible();
    await expect(page.getByText('Central: Almoço até 14h')).toBeVisible();
    // O prato está no balcão do Prédio e na linha do tempo do dia.
    await expect(page.getByText('Prato de teste').filter({ visible: true })).toHaveCount(2);
    // Tocar na refeição abre o Cardápio já nela.
    await expect(page.getByRole('link', { name: /Almoço, Central/ })).toHaveAttribute(
      'href',
      /\/menu\?.*restaurant=6/,
    );
    await expect(page.getByText('Prefeitura: Fechado hoje, segundo a USP')).toBeVisible();
  });

  test('antes do jantar diz quando abre', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2027-03-01T15:00:00-03:00'));
    await mockTable(page, 'restaurants', restaurants);
    await page.goto('guide');
    await expect(page.getByText('Central: Abre às 17h30 (jantar)')).toBeVisible();
  });

  test('café da manhã segue o almoço do dia', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2027-03-01T07:30:00-03:00'));
    await mockTable(page, 'restaurants', restaurants);
    await page.goto('guide');
    await expect(page.getByText('Central: Café da manhã até 8h30')).toBeVisible();
  });

  test('com o almoço fechado pela USP, o café também fica fechado', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2027-03-01T07:30:00-03:00'));
    await mockTable(page, 'restaurants', [
      {
        ...restaurants[0],
        menus: [
          { date: '2027-03-01', meal: 'lunch', items: [], is_closed: true },
          { date: '2027-03-01', meal: 'dinner', items: [], is_closed: true },
        ],
      },
    ]);
    await page.goto('guide');
    // No balcão do Prédio; sem nada para servir, a linha do dia dá lugar a uma frase.
    await expect(
      page.getByRole('link', { name: 'Central Fechado hoje, segundo a USP' }),
    ).toBeVisible();
  });

  test('sem cardápio publicado hoje, nada aparece aberto', async ({ page }) => {
    // Como no recesso de fim de ano: há horário, mas a USP não publicou cardápio para o dia.
    await page.clock.setFixedTime(new Date('2027-03-01T12:00:00-03:00'));
    await mockTable(page, 'restaurants', [
      { ...restaurants[0], menus: [] },
      { id: 8, name: 'Física', restaurant_hours: [], menus: [] },
    ]);
    await page.goto('guide');
    await expect(
      page.getByRole('link', { name: 'Central Sem cardápio publicado hoje' }),
    ).toBeVisible();
    await expect(page.getByRole('link', { name: 'Física Horário não cadastrado' })).toBeVisible();
  });

  test('cardápio só do almoço: o jantar sem cardápio não aparece como próximo', async ({
    page,
  }) => {
    await page.clock.setFixedTime(new Date('2027-03-01T15:00:00-03:00'));
    await mockTable(page, 'restaurants', [{ ...restaurants[0], menus: [restaurants[0].menus[0]] }]);
    await page.goto('guide');
    await expect(page.getByRole('link', { name: 'Central Fechado por hoje' })).toBeVisible();
  });

  test('próximas datas da Agenda na área do aluno', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2027-02-28T12:00:00-03:00'));
    await page.goto('guide');
    await expect(page.getByRole('heading', { level: 2, name: 'Próximas datas' })).toBeVisible();
    // Uma das próximas datas em 28/2/2027, no Calendário Escolar da USP.
    await expect(page.getByText('Início das aulas do 1º semestre').last()).toBeVisible();
  });

  test('o Início mostra só os avisos que ainda valem', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2027-02-28T12:00:00-03:00'));
    await mockTable(page, 'notices', [
      {
        id: 1,
        title: 'Aviso de teste',
        body: 'Texto de teste.',
        link_url: '/agenda',
        valid_until: null,
      },
      { id: 2, title: 'Aviso vencido', body: null, link_url: null, valid_until: '2027-01-01' },
    ]);
    await page.goto('');
    await expect(page.getByRole('heading', { level: 3, name: 'Aviso de teste' })).toBeVisible();
    await expect(page.getByText('Aviso vencido')).toHaveCount(0);
  });
});
