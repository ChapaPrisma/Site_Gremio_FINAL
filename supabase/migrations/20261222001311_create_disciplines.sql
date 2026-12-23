-- Disciplinas: o catálogo da Poli, a ficha de cada disciplina (créditos, ementa, objetivos,
-- programa, avaliação e bibliografia) e a grade de cada curso, vindos do JupiterWeb.
--
-- De onde vem: das mesmas chamadas que as páginas públicas do JupiterWeb fazem, sem login nem
-- chave. O caminho até elas (o bean ControlePublicoDWR) foi mapeado pelo projeto usp-mcp
-- (https://github.com/CaioCastro1/mcp-usp). O leitor das respostas abaixo foi escrito aqui.
--
-- Como chega: private.sync_disciplines() roda a cada 15 minutos pelo pg_cron e faz no máximo
-- uma etapa por vez: as grades dos cursos (uma vez por mês), o catálogo (uma vez por semana) ou
-- até 5 fichas vencidas (cada ficha vale 120 dias, um semestre). Quando nada venceu, não chama
-- a USP. Entre dois pedidos, uma pausa de 1,5 s. Site e app só leem as tabelas.
--
-- Dados pessoais: nenhum. Das respostas do JupiterWeb só se guardam os campos abaixo; nome de
-- professor ou responsável não é lido nem guardado. A bibliografia cita autores de livros, que
-- são referência pública.

create table public.disciplines (
  -- Sigla do JupiterWeb: MAT2453, PME3100, 4323101.
  code text primary key check (code ~ '^[A-Z0-9]{7}$'),
  name text not null check (length(trim(name)) > 0),
  credits_class smallint,
  credits_work smallint,
  -- A ficha, como o JupiterWeb publica. Vazia até a primeira busca da ficha.
  summary text,
  objectives text,
  program text,
  evaluation text,
  criteria text,
  recovery text,
  bibliography text,
  -- Última vez que a disciplina apareceu no catálogo da Poli. Vazio nas disciplinas de outras
  -- unidades (MAT, Física...), que entram pelas grades dos cursos.
  listed_at timestamptz,
  -- Última busca da ficha. Preenchido e com a ficha vazia: o JupiterWeb não tem a ficha.
  checked_at timestamptz
);

comment on table public.disciplines is
  'Catálogo e fichas das disciplinas, do JupiterWeb. Escrito só por private.sync_disciplines().';

-- Cursos da Poli como o JupiterWeb os lista (habilitação ou ciclo básico). O id junta o código
-- do curso e o da habilitação: 3023-3000 é a Engenharia Civil.
create table public.courses (
  id text primary key check (id ~ '^[0-9]+-[0-9]+$'),
  name text not null check (length(trim(name)) > 0),
  -- Última vez que a grade do curso foi buscada.
  checked_at timestamptz not null default now()
);

comment on table public.courses is
  'Cursos da Poli no JupiterWeb. Escrito só por private.sync_disciplines().';

-- A grade pública de cada curso: em que semestre ideal está cada disciplina, e se é
-- obrigatória (required), optativa eletiva (elective) ou optativa livre (free).
create table public.course_disciplines (
  course_id text not null references public.courses (id) on delete cascade,
  discipline_code text not null references public.disciplines (code),
  semester smallint not null check (semester between 1 and 20),
  kind text not null check (kind in ('required', 'elective', 'free')),
  primary key (course_id, discipline_code, semester)
);

create index course_disciplines_discipline_code_idx on public.course_disciplines (discipline_code);

comment on table public.course_disciplines is
  'Grade de cada curso, do JupiterWeb. Escrito só por private.sync_disciplines().';

alter table public.disciplines enable row level security;
alter table public.courses enable row level security;
alter table public.course_disciplines enable row level security;

-- Leitura pública; ninguém escreve pela API.
create policy "Disciplinas são públicas"
  on public.disciplines for select to anon, authenticated using (true);
create policy "Cursos são públicos"
  on public.courses for select to anon, authenticated using (true);
create policy "Grades são públicas"
  on public.course_disciplines for select to anon, authenticated using (true);

-- Registro de cada etapa da busca, para descobrir quando o JupiterWeb falhou ou mudou.
create table private.discipline_sync_log (
  id bigint generated always as identity primary key,
  ran_at timestamptz not null default now(),
  -- courses, catalog ou ficha
  step text not null,
  -- A sigla, na etapa ficha.
  target text,
  ok boolean not null,
  detail text
);

alter table private.discipline_sync_log enable row level security;

-- Transforma a resposta DWR do JupiterWeb em JSON. A resposta é JavaScript:
--   dwr.engine.remote.handleCallback("0","0",{coddis:"MAT2453",nomdis:"C\u00E1lculo...",...});
-- O valor é quase JSON: as strings já vêm com aspas duplas e acentos escapados (\u00E1), e só
-- faltam aspas nos nomes dos campos. Para não mexer no texto das ementas, o corpo é cortado em
-- pedaços que são string ("...") ou não são; as aspas entram só nos pedaços de fora das strings.
-- Se o JupiterWeb recusar o pedido (handleException), levanta um erro com a mensagem dele.
create or replace function private.dwr_to_jsonb(body text)
returns jsonb
language plpgsql
immutable
set search_path = ''
as $$
declare
  kind text;
  payload text;
  converted text;
begin
  if body is null or position('//#DWR-END#' in body) = 0 then
    raise exception 'resposta do JupiterWeb incompleta ou fora do formato DWR: %', left(body, 300);
  end if;

  kind := substring(body from 'remote\.handle(Callback|Exception)\(');
  payload := substring(body from 'remote\.handle(?:Callback|Exception)\("[^"]*","[^"]*",(.*)\);\s*\}\)\(\);');
  if kind is null or payload is null then
    raise exception 'resposta do JupiterWeb sem handleCallback: %', left(body, 300);
  end if;

  select string_agg(
    case
      when piece[1] like '"%' then piece[1]
      else regexp_replace(piece[1], '([{,]\s*)([A-Za-z_$][A-Za-z0-9_$]*)\s*:', '\1"\2":', 'g')
    end, '' order by n)
  into converted
  from regexp_matches(payload, '("(?:[^"\\]|\\.)*"|[^"]+)', 'g') with ordinality as m(piece, n);

  if kind = 'Exception' then
    raise exception 'o JupiterWeb recusou o pedido: %',
      coalesce(converted::jsonb ->> 'localizedMessage', converted::jsonb ->> 'message', left(payload, 200));
  end if;

  return converted::jsonb;
end;
$$;

-- Texto do JupiterWeb sem \r, sem espaços no fim das linhas e sem pilhas de linhas em branco.
-- Texto vazio vira null.
create or replace function private.jupiter_text(value text)
returns text
language sql
immutable
set search_path = ''
as $$
  select nullif(
    btrim(regexp_replace(regexp_replace(replace(value, E'\r', ''), E'[ \t]+\n', E'\n', 'g'),
      E'\n{3,}', E'\n\n', 'g'), E' \t\n'),
    '');
$$;

-- Um pedido ao ControlePublicoDWR, o mesmo que as páginas públicas do JupiterWeb fazem.
-- method: listar ou obter; query: o nome da consulta (pubObterDisciplina...); params: os
-- parâmetros da consulta, como objeto JSON (string ou número).
create or replace function private.jupiter_call(method text, query text, params jsonb)
returns jsonb
language plpgsql
set search_path = ''
as $$
declare
  lines text[] := array[
    'callCount=1',
    'windowName=',
    'c0-scriptName=ControlePublicoDWR',
    'c0-methodName=' || method,
    'c0-id=0',
    'c0-param0=string:' || query];
  refs text[] := '{}';
  param record;
  i integer := 0;
  response extensions.http_response;
begin
  for param in select key, value from jsonb_each(params) loop
    i := i + 1;
    lines := lines || (
      'c0-e' || i || '=' ||
      case jsonb_typeof(param.value)
        when 'number' then 'number:' || (param.value #>> '{}')
        else 'string:' || extensions.urlencode(param.value #>> '{}')
      end);
    refs := refs || (param.key || ':reference:c0-e' || i);
  end loop;
  lines := lines || array[
    'c0-param1=Object_Object:{' || array_to_string(refs, ', ') || '}',
    'batchId=0',
    'instanceId=0',
    'page=%2Fjupiterweb%2FjupCarreira.jsp',
    'scriptSessionId=0000000000000000',
    ''];

  perform extensions.http_set_curlopt('CURLOPT_TIMEOUT', '30');
  response := extensions.http_post(
    'https://uspdigital.usp.br/jupiterweb/dwr/call/plaincall/ControlePublicoDWR.' || method || '.dwr',
    array_to_string(lines, E'\n'),
    'text/plain');
  if response.status <> 200 then
    raise exception 'JupiterWeb respondeu HTTP % a %', response.status, query;
  end if;
  return private.dwr_to_jsonb(response.content);
end;
$$;

-- Etapa 1: os cursos da Poli e a grade de cada um (pubListarCursoEntrada e pubGradeCurricular).
-- Uma grade que não vem deixa a anterior no lugar.
create or replace function private.sync_course_grades()
returns text
language plpgsql
set search_path = ''
as $$
declare
  entry jsonb;
  grade jsonb;
  grade_course text;
  saved integer := 0;
begin
  for entry in
    select value from jsonb_array_elements(
      private.jupiter_call('listar', 'pubListarCursoEntrada', '{"codclg": "3"}'))
  loop
    perform pg_sleep(1.5);
    grade_course := (entry ->> 'codcur') || '-' || (entry ->> 'codhab');
    grade := private.jupiter_call('listar', 'pubGradeCurricular', jsonb_build_object(
      'codcur', entry ->> 'codcur', 'codhab', entry ->> 'codhab', 'tipo', 'N'));
    if jsonb_typeof(grade) <> 'array' or jsonb_array_length(grade) = 0 then
      raise exception 'grade vazia para o curso %', grade_course;
    end if;

    insert into public.courses (id, name, checked_at)
    values (grade_course, regexp_replace(private.jupiter_text(entry ->> 'nomhab'), '^Habilitação:\s*', ''), now())
    on conflict (id) do update set name = excluded.name, checked_at = excluded.checked_at;

    -- Disciplinas de outras unidades (MAT, Física...) entram no catálogo pela grade.
    insert into public.disciplines (code, name, credits_class, credits_work)
    select distinct on (item ->> 'coddis')
      item ->> 'coddis',
      private.jupiter_text(item ->> 'nomdis'),
      nullif(item ->> 'creaul', '')::smallint,
      nullif(item ->> 'cretrb', '')::smallint
    from jsonb_array_elements(grade) as item
    where item ->> 'coddis' ~ '^[A-Z0-9]{7}$' and private.jupiter_text(item ->> 'nomdis') is not null
    on conflict (code) do update set
      credits_class = coalesce(disciplines.credits_class, excluded.credits_class),
      credits_work = coalesce(disciplines.credits_work, excluded.credits_work);

    delete from public.course_disciplines where course_id = grade_course;
    insert into public.course_disciplines (course_id, discipline_code, semester, kind)
    select distinct grade_course, item ->> 'coddis', (item ->> 'numsemidl')::smallint,
      case item ->> 'tipobg' when 'O' then 'required' when 'L' then 'elective' else 'free' end
    from jsonb_array_elements(grade) as item
    where item ->> 'coddis' ~ '^[A-Z0-9]{7}$'
      and private.jupiter_text(item ->> 'nomdis') is not null
      and coalesce(item ->> 'numsemidl', '') ~ '^[1-9][0-9]?$'
    on conflict do nothing;
    saved := saved + 1;
  end loop;

  if saved = 0 then
    raise exception 'o JupiterWeb não listou nenhum curso da Poli';
  end if;
  return saved || ' cursos';
end;
$$;

-- Etapa 2: o catálogo de disciplinas da Poli (a lista pública jupDisciplinaLista, em HTML).
-- Só nome e sigla; a ficha vem depois, uma a uma.
create or replace function private.sync_discipline_catalog()
returns text
language plpgsql
set search_path = ''
as $$
declare
  response extensions.http_response;
  saved integer;
begin
  perform extensions.http_set_curlopt('CURLOPT_TIMEOUT', '120');
  response := extensions.http_get(
    'https://uspdigital.usp.br/jupiterweb/jupDisciplinaLista?letra=A-Z&tipo=D&codcg=3');
  if response.status <> 200 then
    raise exception 'JupiterWeb respondeu HTTP % ao catálogo', response.status;
  end if;

  with listed as (
    select distinct on (m[1]) m[1] as code, private.jupiter_text(m[2]) as name
    from regexp_matches(response.content, 'sgldis=([A-Z0-9]{7})&verdis=\d+[^>]*>([^<]+)<', 'g') as m
  )
  insert into public.disciplines (code, name, listed_at)
  select code, name, now() from listed where name is not null
  on conflict (code) do update set
    listed_at = excluded.listed_at,
    -- A ficha traz o nome mais recente; o catálogo só preenche quem ainda não tem ficha.
    name = case when disciplines.checked_at is null then excluded.name else disciplines.name end;
  get diagnostics saved = row_count;

  -- Menos que isso é sinal de que a página mudou, e não de que a Poli fechou disciplinas.
  if saved < 800 then
    raise exception 'catálogo com só % disciplinas: o JupiterWeb mudou a página?', saved;
  end if;
  return saved || ' disciplinas no catálogo';
end;
$$;

-- Etapa 3: a ficha de uma disciplina (pubObterDisciplina, versão vigente).
create or replace function private.sync_discipline_ficha(discipline text)
returns void
language plpgsql
set search_path = ''
as $$
declare
  ficha jsonb;
begin
  ficha := private.jupiter_call('obter', 'pubObterDisciplina',
    jsonb_build_object('coddis', discipline, 'verdis', 0));
  if jsonb_typeof(ficha) <> 'object' or private.jupiter_text(ficha ->> 'nomdis') is null then
    raise exception 'ficha sem nome';
  end if;

  -- Só os campos da ficha. Nada de professores ou responsáveis.
  update public.disciplines set
    name = private.jupiter_text(ficha ->> 'nomdis'),
    credits_class = nullif(ficha ->> 'creaul', '')::smallint,
    credits_work = nullif(ficha ->> 'cretrb', '')::smallint,
    summary = private.jupiter_text(ficha ->> 'pgmrsudis'),
    objectives = private.jupiter_text(ficha ->> 'objdis'),
    program = private.jupiter_text(ficha ->> 'pgmdis'),
    evaluation = private.jupiter_text(ficha ->> 'dscmtdavl'),
    criteria = private.jupiter_text(ficha ->> 'crtavl'),
    recovery = private.jupiter_text(ficha ->> 'dscnorrcp'),
    bibliography = private.jupiter_text(ficha ->> 'dscbbgdis'),
    checked_at = now()
  where code = discipline;
end;
$$;

-- Uma rodada da busca: faz a primeira etapa que estiver vencida e para.
create or replace function private.sync_disciplines()
returns text
language plpgsql
set search_path = ''
as $$
declare
  result text;
  discipline text;
  fetched integer := 0;
begin
  -- 1. Grades: uma vez por mês, ou quando ainda não há nenhuma.
  if not exists (select 1 from public.courses where checked_at > now() - interval '30 days') then
    begin
      result := private.sync_course_grades();
      insert into private.discipline_sync_log (step, ok, detail) values ('courses', true, result);
    exception when others then
      result := left(sqlerrm, 500);
      insert into private.discipline_sync_log (step, ok, detail) values ('courses', false, result);
      -- Tenta de novo daqui a uma hora; enquanto isso, as rodadas seguem com as fichas.
      update public.courses set checked_at = now() - interval '29 days 23 hours';
    end;
    return 'grades: ' || result;
  end if;

  -- 2. Catálogo: uma vez por semana.
  if not exists (select 1 from public.disciplines where listed_at > now() - interval '7 days') then
    begin
      result := private.sync_discipline_catalog();
      insert into private.discipline_sync_log (step, ok, detail) values ('catalog', true, result);
    exception when others then
      result := left(sqlerrm, 500);
      insert into private.discipline_sync_log (step, ok, detail) values ('catalog', false, result);
    end;
    return 'catálogo: ' || result;
  end if;

  -- 3. Fichas vencidas, até 5 por rodada: primeiro as do 1º semestre dos cursos, depois as das
  -- grades, depois o resto; em cada grupo, a nunca buscada ou a mais antiga.
  for discipline in
    select d.code
    from public.disciplines d
    where d.checked_at is null or d.checked_at < now() - interval '120 days'
    order by
      exists (select 1 from public.course_disciplines c where c.discipline_code = d.code and c.semester = 1) desc,
      exists (select 1 from public.course_disciplines c where c.discipline_code = d.code) desc,
      d.checked_at nulls first,
      d.code
    limit 5
  loop
    if fetched > 0 then
      perform pg_sleep(1.5);
    end if;
    fetched := fetched + 1;
    begin
      perform private.sync_discipline_ficha(discipline);
      insert into private.discipline_sync_log (step, target, ok) values ('ficha', discipline, true);
    exception when others then
      insert into private.discipline_sync_log (step, target, ok, detail)
      values ('ficha', discipline, false, left(sqlerrm, 500));
      -- JupiterWeb fora do ar: para por agora e tenta na próxima rodada.
      if sqlerrm ~* 'JupiterWeb respondeu HTTP|timed? ?out|resolve|connect' then
        return 'fichas: JupiterWeb não respondeu (' || left(sqlerrm, 200) || ')';
      end if;
      -- Sigla que o JupiterWeb não conhece ou ficha fora do formato: marca como buscada, para
      -- não travar a fila. A ficha anterior, se havia, continua no ar.
      update public.disciplines set checked_at = now() where code = discipline;
    end;
  end loop;

  -- O registro só serve para diagnóstico recente.
  delete from private.discipline_sync_log where ran_at < now() - interval '30 days';
  return 'fichas: ' || fetched || ' buscadas';
end;
$$;

revoke all on function private.dwr_to_jsonb(text) from public, anon, authenticated;
revoke all on function private.jupiter_text(text) from public, anon, authenticated;
revoke all on function private.jupiter_call(text, text, jsonb) from public, anon, authenticated;
revoke all on function private.sync_course_grades() from public, anon, authenticated;
revoke all on function private.sync_discipline_catalog() from public, anon, authenticated;
revoke all on function private.sync_discipline_ficha(text) from public, anon, authenticated;
revoke all on function private.sync_disciplines() from public, anon, authenticated;

-- A cada 15 minutos, aos 2, 17, 32 e 47 minutos (o horário do pg_cron é UTC). Quando nada venceu, a
-- rodada termina sem pedir nada à USP.
select cron.schedule('sync-disciplines', '2,17,32,47 * * * *', $$select private.sync_disciplines()$$);
