-- Projetos do Grêmio com grupos de extensão e parcerias com empresas, e as atualizações do
-- andamento de cada um. Leitura pública; pela API ninguém escreve. Ver docs/backend.md (Projetos
-- e parcerias).
--
-- Começa vazia: o site antigo não tinha nenhum projeto lançado, e nenhum é inventado aqui.
-- Depois do login (decisão 0004), quem escreve é a diretoria do Grêmio, com a permissão checada
-- no servidor. Nenhuma coluna guarda dado de pessoa: o parceiro é sempre uma organização (um
-- grupo de extensão ou uma empresa), nunca o nome de alguém.

create table public.projects (
  id bigint generated always as identity primary key,
  -- Com quem: extension_group (grupo de extensão) ou company (empresa ou instituição).
  partner_kind text not null check (partner_kind in ('extension_group', 'company')),
  -- Nome da organização parceira. Vazio quando ainda não há parceiro definido.
  partner_name text check (length(trim(partner_name)) between 2 and 120),
  title text not null check (length(trim(title)) between 2 and 140),
  -- O que o projeto busca atingir.
  description text not null check (length(trim(description)) between 2 and 2000),
  starts_on date,
  expected_end_on date,
  -- planned (planejado), in_progress (em andamento) ou done (concluído).
  status text not null default 'planned' check (status in ('planned', 'in_progress', 'done')),
  created_at timestamptz not null default now(),
  check (expected_end_on is null or starts_on is null or expected_end_on >= starts_on)
);

create table public.project_updates (
  id bigint generated always as identity primary key,
  project_id bigint not null references public.projects (id) on delete cascade,
  posted_on date not null,
  body text not null check (length(trim(body)) between 2 and 2000),
  created_at timestamptz not null default now()
);

create index project_updates_project on public.project_updates (project_id, posted_on);

comment on table public.projects is
  'Projetos do Grêmio com grupos de extensão e empresas. A diretoria vai escrever depois do login. Ver docs/backend.md.';
comment on table public.project_updates is
  'Atualizações do andamento de cada projeto. Ver docs/backend.md.';

alter table public.projects enable row level security;
alter table public.project_updates enable row level security;

create policy "Projetos são públicos"
  on public.projects for select
  to anon, authenticated
  using (true);

create policy "Atualizações de projetos são públicas"
  on public.project_updates for select
  to anon, authenticated
  using (true);
