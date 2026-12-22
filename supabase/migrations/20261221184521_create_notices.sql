-- Avisos do Início: um título, um texto curto, um link e até quando vale. Leitura pública; pela
-- API ninguém escreve. Começa vazia. Ver docs/backend.md (Início).
--
-- Depois do login (decisão 0004), quem escreve é a diretoria do Grêmio. A tela esconde os avisos
-- vencidos; a linha fica até alguém apagar.

create table public.notices (
  id bigint generated always as identity primary key,
  title text not null check (length(trim(title)) between 2 and 120),
  body text check (length(trim(body)) between 2 and 500),
  -- Endereço de fora (https://) ou uma página do site (/agenda).
  link_url text check (link_url ~ '^(https://|/)'),
  -- Último dia em que o aviso aparece (fuso de São Paulo). Vazio: até alguém apagar.
  valid_until date,
  created_at timestamptz not null default now()
);

comment on table public.notices is
  'Avisos do Início. A diretoria vai escrever depois do login. Ver docs/backend.md.';

alter table public.notices enable row level security;

create policy "Avisos são públicos"
  on public.notices for select
  to anon, authenticated
  using (true);
