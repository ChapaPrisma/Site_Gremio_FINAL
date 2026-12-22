-- Duração sugerida para o simulado de uma matéria e prova (simulado.duracao do dados.json; só
-- algumas P2 têm). O simulado usa a duração da prova; sem ela, esta; sem ela, a mediana das
-- provas; sem nenhuma, 110 min. scripts/fujas/questoes.mjs passa a gravar esta coluna; aqui já
-- vai o valor de Cálculo II, a única matéria com questões no banco até agora.

alter table public.fuja_taxonomies
  add column mock_duration_min smallint check (mock_duration_min > 0);

comment on column public.fuja_taxonomies.mock_duration_min is
  'Duração sugerida para o simulado, em minutos, quando a prova não informa a dela.';

update public.fuja_taxonomies set mock_duration_min = 120
where subject_slug = 'calculo-2' and exam = 'p2';
