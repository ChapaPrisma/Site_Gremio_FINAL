-- Salas da Poli e o que acontece nelas (USPolis), a sala de cada turma e as turmas do semestre
-- (JupiterWeb). Servem à tela Salas e grade (src/app/guide/rooms.tsx). Ver docs/backend.md.
--
-- Como chega:
-- - USPolis: uma função no banco (private.sync_rooms) busca as salas e as ocupações dos próximos
--   14 dias, no máximo uma vez por hora, e grava em public.rooms, public.room_occupations e
--   public.class_rooms. É o mesmo caminho do cardápio (extensão http e pg_cron).
-- - JupiterWeb: a Edge Function sync-class-sections lê as páginas públicas de turmas, devagar,
--   e grava em public.class_sections. O pg_cron a chama de madrugada (migração seguinte).
-- Site e app só leem as tabelas: nunca falam com a USP.
--
-- Dados pessoais: o USPolis e o JupiterWeb publicam nomes de professores e de quem reservou
-- cada sala. Nada disso é guardado. De reuniões e eventos fica só o tipo; de aulas e provas,
-- o código da disciplina e da turma.
--
-- AINDA NÃO APLICADA EM PRODUÇÃO (2026-12-22): a aplicação pede confirmação de uma pessoa, que
-- não chegou. Ao aplicar pelo conector, renomeie este arquivo para a versão que o Supabase
-- registrar. Os agendamentos estão na migração seguinte (*_schedule_rooms_sync.sql).

-- ---------- USPolis ----------

-- Salas que a Poli usa. O id é o da sala no USPolis.
create table public.rooms (
  id integer primary key,
  building text not null,
  name text not null,
  -- Lugares, quando o USPolis informa.
  capacity integer,
  -- 0 é o térreo.
  floor smallint,
  accessible boolean not null default false
);

-- O que o USPolis registra em cada sala, dia a dia, de hoje a 13 dias depois. Horários em
-- minutos desde a meia-noite, no horário de São Paulo (7h30 = 450).
create table public.room_occupations (
  room_id integer not null references public.rooms (id) on delete cascade,
  date date not null,
  starts_min smallint not null,
  ends_min smallint not null,
  kind text not null check (kind in ('class', 'exam', 'meeting', 'event')),
  -- Só em aulas (disciplina e turma) e provas (disciplina). Reuniões e eventos ficam sem rótulo.
  subject_code text,
  class_code text
);

create index room_occupations_date_idx on public.room_occupations (date);

-- A sala de cada aula semanal de cada turma, segundo o USPolis. room_id vazio: aula ainda sem sala.
create table public.class_rooms (
  subject_code text not null,
  class_code text not null,
  subject_name text,
  -- 0 é segunda-feira.
  week_day smallint not null check (week_day between 0 and 6),
  starts_min smallint not null,
  ends_min smallint not null,
  room_id integer references public.rooms (id) on delete set null,
  primary key (subject_code, class_code, week_day, starts_min, ends_min)
);

-- ---------- JupiterWeb ----------

-- Turmas oferecidas, como o JupiterWeb publica. Sem professores (ver docs/backend.md).
create table public.class_sections (
  subject_code text not null,
  -- Código da turma. Começa pelo ano e pelo período: 2027101 é do 1º semestre de 2027.
  code text not null,
  subject_name text not null,
  -- "Teórica", "Prática", "Prática Vinculada"..., como o JupiterWeb escreve.
  kind text,
  -- Turma teórica a que esta prática está vinculada.
  theory_code text,
  -- [[dia (0 = segunda), início, fim (minutos)], ...]
  schedule jsonb not null default '[]',
  seats integer,
  enrolled integer,
  -- Vagas por grupo: [["Obrigatória: EP - Engenharia Civil - EC-3", vagas, matriculados], ...]
  seat_groups jsonb not null default '[]',
  primary key (subject_code, code)
);

-- Última busca certa de cada fonte, para a tela dizer de quando são os dados.
create table public.source_checks (
  source text primary key check (source in ('uspolis', 'jupiterweb')),
  checked_at timestamptz
);

insert into public.source_checks (source) values ('uspolis'), ('jupiterweb');

alter table public.rooms enable row level security;
alter table public.room_occupations enable row level security;
alter table public.class_rooms enable row level security;
alter table public.class_sections enable row level security;
alter table public.source_checks enable row level security;

-- Leitura pública; ninguém escreve pela API. Só as funções de busca escrevem.
create policy "rooms are readable by everyone"
  on public.rooms for select to anon, authenticated using (true);
create policy "room occupations are readable by everyone"
  on public.room_occupations for select to anon, authenticated using (true);
create policy "class rooms are readable by everyone"
  on public.class_rooms for select to anon, authenticated using (true);
create policy "class sections are readable by everyone"
  on public.class_sections for select to anon, authenticated using (true);
create policy "source checks are readable by everyone"
  on public.source_checks for select to anon, authenticated using (true);

-- ---------- Registros internos (schema private, fora da API) ----------

create table private.room_sync_log (
  id bigint generated always as identity primary key,
  ran_at timestamptz not null default now(),
  ok boolean not null,
  detail text
);

-- Disciplinas cujas turmas buscamos no JupiterWeb e quando cada uma foi consultada.
create table private.class_section_subjects (
  subject_code text primary key,
  -- Última vez que apareceu na lista de disciplinas da Poli no JupiterWeb. Vazio: veio do USPolis.
  listed_at timestamptz,
  checked_at timestamptz
);

create table private.class_section_sync_log (
  id bigint generated always as identity primary key,
  ran_at timestamptz not null default now(),
  ok boolean not null,
  detail text
);

alter table private.room_sync_log enable row level security;
alter table private.class_section_subjects enable row level security;
alter table private.class_section_sync_log enable row level security;

-- ---------- Busca no USPolis ----------

-- Grava o que o USPolis devolveu: rooms é a resposta de /classrooms/full/ e events a de
-- /allocations/events, de first_day a first_day + 13. Troca tudo de uma vez, numa transação:
-- quem lê no meio da troca vê os dados antigos.
create or replace function private.save_rooms(rooms jsonb, events jsonb, first_day date)
returns text
language plpgsql
set search_path = ''
as $$
declare
  last_day date := first_day + 13;
  -- Salas fora destes prédios (como as da FAU) só ficam se a Poli tiver aula, prova ou evento
  -- nelas. Sem isso, apareceriam sempre como livres.
  poli_buildings text[] := array['Biênio', 'Civil', 'Elétrica', 'Mecânica',
    'Metalúrgica e Materiais', 'Minas e Petróleo', 'Produção', 'Química'];
  room_count integer;
  occupation_count integer;
  class_count integer;
begin
  if jsonb_typeof(rooms) <> 'array' or jsonb_array_length(rooms) = 0 then
    raise exception 'USPolis devolveu a lista de salas vazia ou num formato novo: %', left(rooms::text, 200);
  end if;
  if jsonb_typeof(events) <> 'array' then
    raise exception 'USPolis devolveu as ocupações num formato novo: %', left(events::text, 200);
  end if;

  delete from public.room_occupations;
  delete from public.class_rooms;

  -- Salas de teste do próprio sistema ficam de fora.
  with incoming as (
    select
      (r ->> 'id')::integer as id,
      btrim(regexp_replace(r ->> 'building', '\s+', ' ', 'g')) as building,
      btrim(regexp_replace(r ->> 'name', '\s+', ' ', 'g')) as name,
      nullif((r ->> 'capacity')::integer, 0) as capacity,
      (r ->> 'floor')::smallint as floor,
      coalesce((r ->> 'accessibility')::boolean, false) as accessible
    from jsonb_array_elements(rooms) as r
    where r ->> 'id' is not null and btrim(r ->> 'name') !~* '^teste?$'
  ),
  removed as (
    delete from public.rooms where id not in (select id from incoming)
  )
  insert into public.rooms (id, building, name, capacity, floor, accessible)
  select id, building, name, capacity, floor, accessible from incoming
  on conflict (id) do update set
    building = excluded.building,
    name = excluded.name,
    capacity = excluded.capacity,
    floor = excluded.floor,
    accessible = excluded.accessible;

  -- Ocupações concretas (sem regra de repetição) numa sala conhecida, dentro da janela.
  -- O USPolis às vezes devolve a mesma ocupação duas vezes: o distinct junta.
  insert into public.room_occupations (room_id, date, starts_min, ends_min, kind, subject_code, class_code)
  select distinct
    (e ->> 'classroom_id')::integer,
    left(e ->> 'start', 10)::date,
    (substr(e ->> 'start', 12, 2)::integer * 60 + substr(e ->> 'start', 15, 2)::integer)::smallint,
    (case
      when left(e ->> 'end', 10) > left(e ->> 'start', 10) then 24 * 60
      else substr(e ->> 'end', 12, 2)::integer * 60 + substr(e ->> 'end', 15, 2)::integer
    end)::smallint,
    case e ->> 'type'
      when 'subject' then 'class'
      when 'exam' then 'exam'
      when 'meeting' then 'meeting'
      else 'event'
    end,
    case e ->> 'type'
      when 'subject' then nullif(e #>> '{extendedProps,class_data,subject_code}', '')
      when 'exam' then nullif(e #>> '{extendedProps,reservation_data,subject_code}', '')
    end,
    case when e ->> 'type' = 'subject' then nullif(e #>> '{extendedProps,class_data,code}', '') end
  from jsonb_array_elements(events) as e
  where jsonb_typeof(e -> 'rrule') is distinct from 'object'
    and (e ->> 'classroom_id')::integer in (select id from public.rooms)
    and left(e ->> 'start', 10)::date between first_day and last_day;
  get diagnostics occupation_count = row_count;

  -- A sala de cada aula semanal. Aulas com regra de repetição ainda não têm sala; as que valem
  -- na janela entram sem sala, para a turma aparecer na busca. Uma aula com sala ganha da sem.
  insert into public.class_rooms (subject_code, class_code, subject_name, week_day, starts_min, ends_min, room_id)
  select subject_code, class_code, max(subject_name), week_day, starts_min, ends_min, max(room_id)
  from (
    select
      class_data ->> 'subject_code' as subject_code,
      class_data ->> 'code' as class_code,
      nullif(btrim(class_data ->> 'subject_name'), '') as subject_name,
      (class_data ->> 'week_day')::smallint as week_day,
      (substr(class_data ->> 'start_time', 1, 2)::integer * 60
        + substr(class_data ->> 'start_time', 4, 2)::integer)::smallint as starts_min,
      (substr(class_data ->> 'end_time', 1, 2)::integer * 60
        + substr(class_data ->> 'end_time', 4, 2)::integer)::smallint as ends_min,
      case
        when jsonb_typeof(e -> 'rrule') = 'object' then null
        when (e ->> 'classroom_id')::integer in (select id from public.rooms)
          then (e ->> 'classroom_id')::integer
      end as room_id,
      case
        when jsonb_typeof(e -> 'rrule') = 'object' then
          left(e #>> '{rrule,until}', 10) >= first_day::text
          and left(e #>> '{rrule,dtstart}', 10) <= last_day::text
        else true
      end as active
    from jsonb_array_elements(events) as e,
      lateral (select e #> '{extendedProps,class_data}' as class_data) as data
    where jsonb_typeof(class_data) = 'object'
      and nullif(class_data ->> 'subject_code', '') is not null
      and nullif(class_data ->> 'code', '') is not null
  ) as classes
  where active and week_day between 0 and 6 and ends_min > starts_min
  group by subject_code, class_code, week_day, starts_min, ends_min;
  get diagnostics class_count = row_count;

  delete from public.rooms as r
  where not (r.building = any (poli_buildings))
    and not exists (select 1 from public.room_occupations as o where o.room_id = r.id)
    and not exists (select 1 from public.class_rooms as c where c.room_id = r.id);

  select count(*) into room_count from public.rooms;
  update public.source_checks set checked_at = now() where source = 'uspolis';

  return format('%s salas, %s ocupações, %s aulas semanais (%s a %s)',
    room_count, occupation_count, class_count, first_day, last_day);
end;
$$;

-- Busca no USPolis e grava. No máximo uma consulta por hora, onde quer que seja chamada, mesmo
-- se a anterior falhou: o USPolis é um sistema pequeno. Se ele cair ou mudar o formato, o erro
-- vai para private.room_sync_log e os dados anteriores ficam no ar.
create or replace function private.sync_rooms()
returns void
language plpgsql
set search_path = ''
as $$
declare
  today date := (now() at time zone 'America/Sao_Paulo')::date;
  agent extensions.http_header[] := array[
    extensions.http_header('User-Agent', 'Site do Gremio Politecnico (salas livres)')];
  rooms_response extensions.http_response;
  events_response extensions.http_response;
begin
  -- 55 minutos, e não 60: o agendador atrasa ou adianta alguns segundos.
  if exists (select 1 from private.room_sync_log where ran_at > now() - interval '55 minutes') then
    return;
  end if;

  begin
    perform extensions.http_set_curlopt('CURLOPT_TIMEOUT', '60');
    rooms_response := extensions.http((
      'GET', 'https://www.uspolis.com.br/api/classrooms/full/', agent, null, null
    )::extensions.http_request);
    if rooms_response.status <> 200 then
      raise exception 'USPolis respondeu HTTP % para as salas', rooms_response.status;
    end if;

    events_response := extensions.http((
      'GET',
      format('https://www.uspolis.com.br/api/allocations/events?start=%s&end=%s', today, today + 13),
      agent, null, null
    )::extensions.http_request);
    if events_response.status <> 200 then
      raise exception 'USPolis respondeu HTTP % para as ocupações', events_response.status;
    end if;

    insert into private.room_sync_log (ok, detail)
    values (true, private.save_rooms(rooms_response.content::jsonb, events_response.content::jsonb, today));
  exception when others then
    insert into private.room_sync_log (ok, detail) values (false, left(sqlerrm, 500));
  end;

  -- O registro só serve para diagnóstico recente.
  delete from private.room_sync_log where ran_at < now() - interval '30 days';
end;
$$;

-- ---------- Turmas do JupiterWeb (usadas pela Edge Function sync-class-sections) ----------

-- Guarda a lista de disciplinas da Poli que o JupiterWeb publica. Uma disciplina que sumiu da
-- lista há mais de uma semana, e que o USPolis também não tem, sai junto com as turmas.
create or replace function private.save_class_section_list(codes text[])
returns integer
language sql
set search_path = ''
as $$
  with saved as (
    insert into private.class_section_subjects (subject_code, listed_at)
    select distinct code, now() from unnest(codes) as code where code ~ '^[A-Z0-9]{7}$'
    on conflict (subject_code) do update set listed_at = excluded.listed_at
    returning 1
  ),
  gone as (
    delete from private.class_section_subjects as s
    where s.listed_at < now() - interval '7 days'
      and not exists (select 1 from public.class_rooms as c where c.subject_code = s.subject_code)
    returning s.subject_code
  ),
  gone_sections as (
    delete from public.class_sections where subject_code in (select subject_code from gone)
  )
  select count(*)::integer from saved;
$$;

-- Se a lista de disciplinas da Poli precisa ser lida de novo (uma vez por dia).
create or replace function private.class_section_list_is_due()
returns boolean
language sql
set search_path = ''
as $$
  select coalesce(max(listed_at) < now() - interval '1 day', true)
  from private.class_section_subjects;
$$;

-- Separa as próximas disciplinas a consultar: as nunca consultadas e as consultadas há mais de
-- 3 dias, as mais antigas primeiro, no máximo batch_size. Marca-as como consultadas agora, para
-- duas chamadas ao mesmo tempo não pegarem as mesmas. Devolve nada se a última rodada começou
-- há menos de 10 minutos: chamar a função mais vezes não faz o JupiterWeb ser consultado mais.
create or replace function private.claim_class_section_batch(batch_size integer)
returns setof text
language plpgsql
set search_path = ''
as $$
begin
  lock table private.class_section_sync_log in exclusive mode;
  if exists (select 1 from private.class_section_sync_log where ran_at > now() - interval '10 minutes') then
    return;
  end if;
  insert into private.class_section_sync_log (ok, detail) values (true, 'rodada iniciada');
  delete from private.class_section_sync_log where ran_at < now() - interval '30 days';

  -- Disciplinas que o USPolis tem e a lista da Poli não (MAT, MAC, Física...).
  insert into private.class_section_subjects (subject_code)
  select distinct subject_code from public.class_rooms where subject_code ~ '^[A-Z0-9]{7}$'
  on conflict (subject_code) do nothing;

  return query
  update private.class_section_subjects as s set checked_at = now()
  where s.subject_code in (
    select subject_code from private.class_section_subjects
    where checked_at is null or checked_at < now() - interval '3 days'
    order by checked_at nulls first, subject_code
    limit batch_size
    for update skip locked
  )
  returning s.subject_code;
end;
$$;

-- Troca as turmas de uma disciplina pelas que o JupiterWeb mostra agora. sections é a lista
-- montada pela Edge Function (supabase/functions/sync-class-sections/parse.ts).
create or replace function private.save_class_sections(subject text, subject_name text, sections jsonb)
returns integer
language plpgsql
set search_path = ''
as $$
declare
  saved integer;
begin
  delete from public.class_sections where subject_code = subject;
  insert into public.class_sections
    (subject_code, code, subject_name, kind, theory_code, schedule, seats, enrolled, seat_groups)
  select
    subject,
    s ->> 'code',
    coalesce(nullif(save_class_sections.subject_name, ''), subject),
    nullif(s ->> 'kind', ''),
    nullif(s ->> 'theoryCode', ''),
    coalesce(s -> 'schedule', '[]'),
    (s ->> 'seats')::integer,
    (s ->> 'enrolled')::integer,
    coalesce(s -> 'seatGroups', '[]')
  from jsonb_array_elements(sections) as s
  where nullif(s ->> 'code', '') is not null
  on conflict (subject_code, code) do nothing;
  get diagnostics saved = row_count;
  return saved;
end;
$$;

-- Uma disciplina cuja página falhou volta a ser consultada na próxima rodada.
create or replace function private.release_class_section_subject(subject text)
returns void
language sql
set search_path = ''
as $$
  update private.class_section_subjects set checked_at = null where subject_code = subject;
$$;

-- Fecha a rodada no registro e, se alguma página deu certo, atualiza a data mostrada na tela.
create or replace function private.finish_class_section_batch(ok boolean, detail text, any_success boolean)
returns void
language sql
set search_path = ''
as $$
  insert into private.class_section_sync_log (ok, detail) values (ok, left(detail, 500));
  update public.source_checks set checked_at = now() where source = 'jupiterweb' and any_success;
$$;

revoke all on function private.save_rooms(jsonb, jsonb, date) from public, anon, authenticated;
revoke all on function private.sync_rooms() from public, anon, authenticated;
revoke all on function private.save_class_section_list(text[]) from public, anon, authenticated;
revoke all on function private.class_section_list_is_due() from public, anon, authenticated;
revoke all on function private.claim_class_section_batch(integer) from public, anon, authenticated;
revoke all on function private.save_class_sections(text, text, jsonb) from public, anon, authenticated;
revoke all on function private.release_class_section_subject(text) from public, anon, authenticated;
revoke all on function private.finish_class_section_batch(boolean, text, boolean) from public, anon, authenticated;
