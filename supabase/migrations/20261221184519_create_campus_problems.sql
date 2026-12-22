-- Mapa de problemas do campus: bebedouro quebrado, banheiro sem papel, poste apagado.
-- Só a leitura. Ver docs/backend.md (Mapa de problemas).
--
-- Começa vazia e ninguém registra nem apoia: se o registro continua anônimo (como no site antigo)
-- ou passa a exigir login ainda vai ser decidido pelo usuário. Por isso não há coluna de IP, de
-- código da conexão, de autor nem de foto. Quando o registro abrir, o que identificar quem
-- registrou ou apoiou fica numa coluna sem permissão de leitura pública ou em outra tabela, com
-- prazo de guarda escrito na migração (docs/lgpd.md).
--
-- A leitura pública é por coluna: anon e authenticated só leem as colunas abaixo. Uma coluna nova
-- nasce sem leitura pública até alguém conceder. Registros descartados pela moderação não saem.

create table public.campus_problems (
  id bigint generated always as identity primary key,
  category text not null check (category in (
    'water', 'restroom', 'lighting', 'cleaning', 'structure',
    'climate', 'internet', 'accessibility', 'safety', 'other')),
  body text not null check (length(trim(body)) between 3 and 500),
  -- O lugar, dentro do retângulo do mapa do campus (src/data/campus-map.json).
  lat double precision not null check (lat between -23.577 and -23.548),
  lon double precision not null check (lon between -46.746 and -46.7035),
  -- open (aberto), forwarded (levado à diretoria), resolved (resolvido) ou discarded (descartado).
  status text not null default 'open' check (status in ('open', 'forwarded', 'resolved', 'discarded')),
  -- Quantas pessoas disseram "eu também vi isso".
  supports integer not null default 0 check (supports >= 0),
  created_at timestamptz not null default now()
);

create index campus_problems_created on public.campus_problems (created_at desc);

comment on table public.campus_problems is
  'Mapa de problemas do campus, só leitura por enquanto. Leitura pública por coluna. Ver docs/backend.md.';

alter table public.campus_problems enable row level security;

revoke all on public.campus_problems from anon, authenticated;
grant select (id, category, body, lat, lon, status, supports, created_at)
  on public.campus_problems to anon, authenticated;

create policy "Problemas não descartados são públicos"
  on public.campus_problems for select
  to anon, authenticated
  using (status <> 'discarded');
