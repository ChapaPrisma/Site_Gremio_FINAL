-- Jogos da Poli: data, adversário, placar e onde assistir. Leitura pública; pela API ninguém escreve.
-- Começa vazia. Ver docs/backend.md (Atlética).
--
-- Depois do login (decisão 0004), quem escreve é a Atlética e os times. Só times e instituições: nada
-- de nome de atleta nesta tabela (docs/lgpd.md).

create table public.matches (
  id bigint generated always as identity primary key,
  -- "Basquete feminino", "Futsal masculino".
  sport text not null check (length(trim(sport)) between 2 and 60),
  -- "InterUSP 2027", "BichUSP 2027".
  competition text check (length(trim(competition)) between 2 and 80),
  opponent text not null check (length(trim(opponent)) between 2 and 80),
  starts_at timestamptz not null,
  venue text check (length(trim(venue)) between 2 and 120),
  -- Os dois ou nenhum: sem placar, o jogo ainda não acabou.
  poli_score integer check (poli_score >= 0),
  opponent_score integer check (opponent_score >= 0),
  stream_url text check (stream_url ~ '^https://'),
  created_at timestamptz not null default now(),
  check ((poli_score is null) = (opponent_score is null))
);

create index matches_starts_at_idx on public.matches (starts_at);

comment on table public.matches is
  'Jogos da Poli. A Atlética e os times vão escrever depois do login. Ver docs/backend.md.';

alter table public.matches enable row level security;

create policy "Jogos são públicos"
  on public.matches for select
  to anon, authenticated
  using (true);
