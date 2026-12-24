-- Questões do Fuja: para cada matéria e prova (P2 e P3), os tópicos e os padrões de questão, as
-- provas analisadas e cada questão delas, com tópicos, padrões, valor e a página do PDF do
-- enunciado e da resolução. É a base do Raio-X, do banco de questões e do simulado (docs/fujas.md).
-- Os dados vêm dos dados.json da pasta do material, por scripts/fujas/questoes.mjs. Leitura
-- pública; pela API ninguém escreve: só migrações. Nada de nomes de pessoas: o script não lê
-- os campos de professores nem de quem transcreveu.

-- Uma linha por matéria e prova que tem questões. Apagar a linha apaga tópicos, padrões, provas
-- e questões dela (é assim que o script regrava uma pasta).
create table public.fuja_taxonomies (
  subject_slug text not null references public.fuja_subjects (slug) on update cascade,
  exam text not null check (exam in ('p2', 'p3')),
  -- A lista de tópicos e padrões ainda é uma proposta, sem revisão final.
  draft boolean not null,
  -- O que a prova costuma cobrar e como o material se organiza, em um parágrafo.
  summary text check (length(trim(summary)) > 0),
  primary key (subject_slug, exam)
);

comment on table public.fuja_taxonomies is
  'Matéria e prova do Fuja com questões analisadas. Gerado por scripts/fujas/questoes.mjs.';

create table public.fuja_topics (
  subject_slug text not null,
  exam text not null,
  slug text not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null check (length(trim(name)) > 0),
  -- Assunto maior a que o tópico pertence ("Máximos e mínimos").
  group_name text not null check (length(trim(group_name)) > 0),
  position smallint not null,
  primary key (subject_slug, exam, slug),
  foreign key (subject_slug, exam) references public.fuja_taxonomies on delete cascade on update cascade
);

comment on table public.fuja_topics is
  'Tópicos de uma prova do Fuja. Gerado por scripts/fujas/questoes.mjs.';

create table public.fuja_patterns (
  subject_slug text not null,
  exam text not null,
  -- Código do padrão, como nos PDFs ("P-LAGRANGE").
  code text not null check (length(trim(code)) > 0),
  name text not null check (length(trim(name)) > 0),
  -- Como reconhecer a questão no enunciado.
  recognize text not null check (length(trim(recognize)) > 0),
  -- Como atacar.
  method text not null check (length(trim(method)) > 0),
  position smallint not null,
  primary key (subject_slug, exam, code),
  foreign key (subject_slug, exam) references public.fuja_taxonomies on delete cascade on update cascade
);

comment on table public.fuja_patterns is
  'Padrões de questão de uma prova do Fuja. Gerado por scripts/fujas/questoes.mjs.';

create table public.fuja_papers (
  -- Como nos nomes dos PDFs: MAT2454-2024-P2.
  id text primary key,
  subject_slug text not null,
  exam text not null,
  -- Vazio só na coletânea de questões antigas, sem data.
  year smallint check (year between 1900 and 2100),
  -- Duração da prova em minutos, quando o material informa.
  duration_min smallint check (duration_min > 0),
  -- Material de origem incerta: aparece no banco, mas fica fora das contas do Raio-X.
  complementary boolean not null default false,
  -- PDFs no catálogo (fuja_files). A checagem fica para o fim da transação: o catálogo apaga e
  -- insere de novo os PDFs de uma pasta, e a prova não pode apontar para um PDF que saiu.
  statement_path text not null references public.fuja_files (path) deferrable initially deferred,
  solution_path text not null references public.fuja_files (path) deferrable initially deferred,
  position smallint not null,
  foreign key (subject_slug, exam) references public.fuja_taxonomies on delete cascade on update cascade
);

create index fuja_papers_subject_exam_idx on public.fuja_papers (subject_slug, exam);

comment on table public.fuja_papers is
  'Provas analisadas no Raio-X do Fuja, com os PDFs do enunciado e da resolução. Gerado por scripts/fujas/questoes.mjs.';

create table public.fuja_questions (
  -- Como nos Markdowns: MAT2454-2024-P2-Q3.
  id text primary key,
  paper_id text not null references public.fuja_papers (id) on delete cascade on update cascade,
  number smallint not null check (number > 0),
  -- Valor da questão; vazio quando a prova não informa.
  points numeric(5, 2) check (points > 0),
  -- O que a questão pede, em uma linha.
  summary text not null check (length(trim(summary)) > 0),
  -- Slugs de fuja_topics da mesma matéria e prova (o script confere).
  topics text[] not null check (cardinality(topics) > 0),
  -- Códigos de fuja_patterns; o primeiro é o padrão principal (o script confere).
  patterns text[] not null check (cardinality(patterns) > 0),
  -- Página do PDF em que a questão começa, no enunciado e na resolução.
  statement_page smallint not null check (statement_page > 0),
  solution_page smallint not null check (solution_page > 0),
  -- Anulada na prova original, mantida para treino.
  voided boolean not null default false,
  unique (paper_id, number)
);

comment on table public.fuja_questions is
  'Questões das provas do Fuja. Gerado por scripts/fujas/questoes.mjs.';

alter table public.fuja_taxonomies enable row level security;
alter table public.fuja_topics enable row level security;
alter table public.fuja_patterns enable row level security;
alter table public.fuja_papers enable row level security;
alter table public.fuja_questions enable row level security;

create policy "Taxonomias do Fuja são públicas"
  on public.fuja_taxonomies for select to anon, authenticated using (true);
create policy "Tópicos do Fuja são públicos"
  on public.fuja_topics for select to anon, authenticated using (true);
create policy "Padrões do Fuja são públicos"
  on public.fuja_patterns for select to anon, authenticated using (true);
create policy "Provas do Fuja são públicas"
  on public.fuja_papers for select to anon, authenticated using (true);
create policy "Questões do Fuja são públicas"
  on public.fuja_questions for select to anon, authenticated using (true);
