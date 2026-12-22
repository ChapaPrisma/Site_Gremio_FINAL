-- Salas da Poli e o que acontece nelas (USPolis), a sala de cada turma e as turmas do semestre
-- (JupiterWeb). Servem à tela Salas e grade (src/app/guide/rooms.tsx). Ver docs/backend.md.
--
-- Como chega:
-- - USPolis: uma função no banco (private.sync_rooms) busca as salas e as ocupações dos próximos
--   14 dias, no máximo uma vez por hora, e grava em public.rooms, public.room_occupations e
--   public.class_rooms. É o mesmo caminho do cardápio (extensão http e pg_cron).
-- - JupiterWeb: a Edge Function sync-class-sections lê as páginas públicas de turmas, devagar,
--   e grava em public.class_sections. O pg_cron a chama de madrugada (migração seguinte). A fila
--   de disciplinas é public.disciplines, da frente Disciplinas (migração
--   20261222001311_create_disciplines, que precisa vir antes desta), mais as que o USPolis tem.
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
  -- Primeiro e último dia de aula, como o JupiterWeb publica. Servem ao fim da série no .ics.
  starts_on date,
  ends_on date,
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

-- Quando a página de turmas de cada disciplina foi lida no JupiterWeb. A fila em si não fica
-- aqui: é public.disciplines mais as disciplinas de public.class_rooms. Disciplina sem linha
-- aqui nunca foi lida.
create table private.class_section_checks (
  subject_code text primary key,
  checked_at timestamptz not null
);

create table private.class_section_sync_log (
  id bigint generated always as identity primary key,
  ran_at timestamptz not null default now(),
  -- Vazio enquanto a rodada está em andamento; true ou false quando ela termina.
  ok boolean,
  detail text
);

alter table private.room_sync_log enable row level security;
alter table private.class_section_checks enable row level security;
alter table private.class_section_sync_log enable row level security;

-- ---------- Busca no USPolis ----------

-- Descreve a forma de uma resposta JSON sem copiar o conteúdo dela (que pode trazer nomes de
-- pessoas): o tipo e, num objeto, as chaves. Serve às mensagens de erro do registro.
create or replace function private.json_shape(value jsonb)
returns text
language sql
immutable
set search_path = ''
as $$
  select case jsonb_typeof(value)
    when 'object' then 'objeto com as chaves '
      || coalesce((select string_agg(key, ', ' order by key) from jsonb_object_keys(value) as key), '(nenhuma)')
    when 'array' then format('lista de %s itens', jsonb_array_length(value))
    else coalesce(jsonb_typeof(value), 'vazio')
  end;
$$;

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
    raise exception 'USPolis devolveu a lista de salas vazia ou num formato novo: %', private.json_shape(rooms);
  end if;
  if jsonb_typeof(events) <> 'array' then
    raise exception 'USPolis devolveu as ocupações num formato novo: %', private.json_shape(events);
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
    -- 25 s por pedido: com o USPolis lento, a busca desiste e tenta na hora seguinte.
    perform extensions.http_set_curlopt('CURLOPT_TIMEOUT', '25');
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
    -- Sem trechos da resposta no registro: uma mensagem como 'invalid input syntax for type
    -- integer: "..."' traria o valor lido, que pode ser um nome. O que vem entre aspas sai.
    insert into private.room_sync_log (ok, detail)
    values (false, left(regexp_replace(sqlerrm, '"[^"]*"', '"..."', 'g'), 500));
  end;

  -- O registro só serve para diagnóstico recente.
  delete from private.room_sync_log where ran_at < now() - interval '30 days';
end;
$$;

-- ---------- Turmas do JupiterWeb (usadas pela Edge Function sync-class-sections) ----------

-- A janela da busca: das 3h às 6h de São Paulo, quando o JupiterWeb está calmo. A trava fica no
-- banco, e não só no agendamento: a Edge Function é pública, e chamá-la fora da janela não faz
-- nada.
create or replace function private.class_section_window(at timestamptz)
returns boolean
language sql
stable
set search_path = ''
as $$
  select extract(hour from at at time zone 'America/Sao_Paulo') between 3 and 5;
$$;

-- Abre uma rodada e devolve as próximas disciplinas a ler, no máximo batch_size. Não devolve
-- nada (e a Edge Function não consulta o JupiterWeb) fora da janela, com outra rodada em
-- andamento ou se a última começou há menos de 8 minutos.
--
-- A fila: public.disciplines (o catálogo da Poli e as disciplinas das grades dos cursos, da
-- frente Disciplinas; course_disciplines aponta para ela, então já está incluída) e as
-- disciplinas que o USPolis tem. Primeiro as nunca lidas; depois as vencidas, as mais antigas
-- primeiro. Vencida: lida há mais de 3 dias, se tem turmas guardadas ou sala no USPolis; há mais
-- de 14 dias, se não tinha oferecimento. Nada é marcado aqui: a disciplina só conta como lida
-- depois de lida (private.save_class_sections ou private.mark_class_section_checked). Uma rodada
-- cortada no meio deixa a fila como estava.
create or replace function private.claim_class_section_batch(batch_size integer)
returns setof text
language plpgsql
set search_path = ''
as $$
begin
  if not private.class_section_window(now()) then
    return;
  end if;
  lock table private.class_section_sync_log in exclusive mode;
  -- Rodada sem fim registrado há mais de 30 minutos foi cortada e não segura as seguintes.
  if exists (
    select 1 from private.class_section_sync_log
    where ran_at > now() - interval '8 minutes'
      or (ok is null and ran_at > now() - interval '30 minutes')
  ) then
    return;
  end if;
  insert into private.class_section_sync_log (ok, detail) values (null, 'rodada iniciada');
  delete from private.class_section_sync_log where ran_at < now() - interval '30 days';

  -- Disciplinas que saíram das duas listas saem com as turmas. Com public.disciplines vazia
  -- (banco novo, frente Disciplinas sem dados), nada sai.
  if exists (select 1 from public.disciplines) then
    delete from public.class_sections as s
    where not exists (select 1 from public.disciplines as d where d.code = s.subject_code)
      and not exists (select 1 from public.class_rooms as c where c.subject_code = s.subject_code);
    delete from private.class_section_checks as k
    where not exists (select 1 from public.disciplines as d where d.code = k.subject_code)
      and not exists (select 1 from public.class_rooms as c where c.subject_code = k.subject_code);
  end if;

  return query
  select queue.code
  from (
    select code from public.disciplines
    union
    select subject_code from public.class_rooms where subject_code ~ '^[A-Z0-9]{7}$'
  ) as queue (code)
  left join private.class_section_checks as k on k.subject_code = queue.code
  where k.checked_at is null
    or k.checked_at < now() - case
      when exists (select 1 from public.class_sections as s where s.subject_code = queue.code)
        or exists (select 1 from public.class_rooms as c where c.subject_code = queue.code)
        then interval '3 days'
      else interval '14 days'
    end
  order by k.checked_at nulls first, queue.code
  limit batch_size;
end;
$$;

-- A disciplina foi lida agora.
create or replace function private.mark_class_section_checked(subject text)
returns void
language sql
set search_path = ''
as $$
  insert into private.class_section_checks (subject_code, checked_at) values (subject, now())
  on conflict (subject_code) do update set checked_at = excluded.checked_at;
$$;

-- Troca as turmas de uma disciplina pelas que o JupiterWeb mostra agora e a marca como lida.
-- sections é a lista montada pela Edge Function (supabase/functions/sync-class-sections/parse.ts).
-- O nome da disciplina não é guardado aqui: vem de public.disciplines.
create or replace function private.save_class_sections(subject text, sections jsonb)
returns integer
language plpgsql
set search_path = ''
as $$
declare
  saved integer;
begin
  delete from public.class_sections where subject_code = subject;
  insert into public.class_sections
    (subject_code, code, kind, theory_code, schedule, seats, enrolled, seat_groups, starts_on, ends_on)
  select
    subject,
    s ->> 'code',
    nullif(s ->> 'kind', ''),
    nullif(s ->> 'theoryCode', ''),
    coalesce(s -> 'schedule', '[]'),
    (s ->> 'seats')::integer,
    (s ->> 'enrolled')::integer,
    coalesce(s -> 'seatGroups', '[]'),
    nullif(s ->> 'startsOn', '')::date,
    nullif(s ->> 'endsOn', '')::date
  from jsonb_array_elements(sections) as s
  where nullif(s ->> 'code', '') is not null
  on conflict (subject_code, code) do nothing;
  get diagnostics saved = row_count;
  perform private.mark_class_section_checked(subject);
  return saved;
end;
$$;

-- Uma disciplina cuja página falhou fica para a noite seguinte: conta como lida há 2 dias e
-- vence de novo em 1 dia (ou, sem oferecimento, em 12). Não volta para o começo da fila, para
-- uma página que sempre falha não ser pedida toda rodada.
create or replace function private.defer_class_section_subject(subject text)
returns void
language sql
set search_path = ''
as $$
  insert into private.class_section_checks (subject_code, checked_at)
  values (subject, now() - interval '2 days')
  on conflict (subject_code) do update set checked_at = excluded.checked_at;
$$;

-- Fecha a rodada aberta no registro e, se alguma página deu certo, atualiza a data mostrada na
-- tela.
create or replace function private.finish_class_section_batch(ok boolean, detail text, any_success boolean)
returns void
language sql
set search_path = ''
as $$
  update private.class_section_sync_log
  set ok = finish_class_section_batch.ok, detail = left(finish_class_section_batch.detail, 500)
  where id = (select max(id) from private.class_section_sync_log where ok is null);
  update public.source_checks set checked_at = now() where source = 'jupiterweb' and any_success;
$$;

revoke all on function private.json_shape(jsonb) from public, anon, authenticated;
revoke all on function private.save_rooms(jsonb, jsonb, date) from public, anon, authenticated;
revoke all on function private.sync_rooms() from public, anon, authenticated;
revoke all on function private.class_section_window(timestamptz) from public, anon, authenticated;
revoke all on function private.claim_class_section_batch(integer) from public, anon, authenticated;
revoke all on function private.mark_class_section_checked(text) from public, anon, authenticated;
revoke all on function private.save_class_sections(text, jsonb) from public, anon, authenticated;
revoke all on function private.defer_class_section_subject(text) from public, anon, authenticated;
revoke all on function private.finish_class_section_batch(boolean, text, boolean) from public, anon, authenticated;
