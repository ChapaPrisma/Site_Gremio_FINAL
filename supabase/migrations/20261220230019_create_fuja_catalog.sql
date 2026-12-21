-- Catálogo do Fuja: o que existe para cada matéria e prova (P2 e P3) e onde está o PDF de cada
-- material no bucket `fujas` (migração create_fujas_bucket). Ver docs/fujas.md e docs/backend.md.
-- Site e app leem estas tabelas; material novo entra rodando scripts/fujas/catalogo.mjs, sem
-- atualizar o app. Leitura pública; pela API ninguém escreve: só migrações.

create table public.fuja_subjects (
  slug text primary key check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null check (length(trim(name)) > 0),
  -- Código da disciplina no Júpiter, como nos nomes dos PDFs.
  code text not null check (length(trim(code)) > 0),
  -- Semestre em que a matéria costuma ser cursada; a tela agrupa por ele.
  semester smallint not null check (semester between 1 and 10),
  -- Ordem na lista de matérias.
  position smallint not null
);

comment on table public.fuja_subjects is
  'Matérias do Fuja. Gerado por scripts/fujas/catalogo.mjs; ver docs/fujas.md.';

create table public.fuja_files (
  -- Caminho do PDF no bucket fujas: <matéria>/<p2|p3>/<arquivo>.pdf. O endereço público é
  -- <projeto>/storage/v1/object/public/fujas/<path>.
  path text primary key,
  subject_slug text not null references public.fuja_subjects (slug) on update cascade,
  exam text not null check (exam in ('p2', 'p3')),
  -- exam: prova de um ano (ou coletânea sem data); block: questões de um assunto;
  -- mock: questões avulsas para montar um simulado; guide: guia de estudo da prova.
  kind text not null check (kind in ('exam', 'block', 'mock', 'guide')),
  -- O ano da prova ("2024 (reoferecimento)"), o assunto do bloco ou o nome do guia. Os PDFs
  -- de um mesmo material (enunciado e resolução) têm o mesmo título.
  title text not null check (length(trim(title)) > 0),
  -- statement: enunciado, sem resposta; solution: resolução. Vazio só nos guias.
  version text check (version in ('statement', 'solution')),
  -- Ressalva sobre o material, como "Prova parcial: só a Q3."
  note text,
  size_bytes integer not null check (size_bytes > 0),
  -- Ordem dentro da matéria e da prova.
  position smallint not null,
  check (path like subject_slug || '/' || exam || '/%.pdf'),
  check ((kind = 'guide') = (version is null))
);

create index fuja_files_subject_slug_idx on public.fuja_files (subject_slug);

comment on table public.fuja_files is
  'Um PDF do Fuja por linha, com o caminho no bucket fujas. Gerado por scripts/fujas/catalogo.mjs.';

alter table public.fuja_subjects enable row level security;
alter table public.fuja_files enable row level security;

create policy "Matérias do Fuja são públicas"
  on public.fuja_subjects for select
  to anon, authenticated
  using (true);

create policy "Catálogo do Fuja é público"
  on public.fuja_files for select
  to anon, authenticated
  using (true);
