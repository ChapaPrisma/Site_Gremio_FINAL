-- Disciplinas: espera entre tentativas, nomes de docentes fora das fichas e tempo máximo da rodada.
-- Corrige a migração create_disciplines, que já está aplicada.
--
-- 1. Espera: cada etapa olha o próprio registro (private.discipline_sync_log) antes de pedir de
--    novo à USP. Grades: no máximo uma tentativa a cada 6 horas; catálogo: uma a cada 24 horas;
--    fichas: depois de uma falha de rede, uma hora sem tentar. Antes, uma etapa que falhava se
--    repetia a cada 15 minutos (o catálogo, 1,4 MB por vez) e as fichas nunca chegavam.
-- 2. Grade vazia ou ilegível de um curso não derruba a etapa: o curso fica com a grade anterior e
--    o registro conta quantos ficaram de fora.
-- 3. LGPD: título seguido de nome ("Prof. Fulano de Tal", "Dra. Fulana", "Docente: Fulano") vira
--    "docente" em todos os campos da ficha, bibliografia incluída. Vale para as fichas novas e para
--    as já copiadas.
-- 4. Tempo: cada pedido ao ControlePublicoDWR espera no máximo 20 s (antes, 30 s), e a rodada do
--    pg_cron roda com statement_timeout de 5 minutos. O pior caso (grades: 12 pedidos de 20 s
--    com 1,5 s de pausa) fica abaixo disso.

-- Nome de pessoa depois de um título, como o JupiterWeb escreve: palavras com inicial maiúscula,
-- iniciais ("J.") e as partículas de, da, do, dos, das, e.
create or replace function private.redact_people(value text)
returns text
language sql
immutable
set search_path = ''
as $$
  select regexp_replace(
    regexp_replace(
      value,
      -- Docente: Fulano de Tal, Beltrana Silva
      '\m([Dd]ocentes?|[Rr]espons[áa]ve(l|is))(\s*\([^)]*\))?\s*:\s*[A-ZÀ-ÖØ-Þ][A-Za-zÀ-ÖØ-öø-ÿ''.-]*'
        || '((\s+|\s*,\s*|\s+e\s+)((de|da|do|dos|das|e)\s+)?[A-ZÀ-ÖØ-Þ][A-Za-zÀ-ÖØ-öø-ÿ''.-]*)*',
      'docente', 'g'),
    -- Prof. Fulano de Tal, Profa. Fulana, Profª Fulana, Professor(a) Fulano, Dr. Fulano, Dra. Fulana
    '\m([Pp]rof(essor(a|es|as)?|essor\(a\)|a|ª|as|es)?|Dr(a|as|s)?)\.?(\s+(Dr(a)?\.|Prof(a|ª)?\.))*\s+'
      || '[A-ZÀ-ÖØ-Þ][A-Za-zÀ-ÖØ-öø-ÿ''.-]*(\s+((de|da|do|dos|das|e)\s+)?[A-ZÀ-ÖØ-Þ][A-Za-zÀ-ÖØ-öø-ÿ''.-]*)*',
    'docente', 'g');
$$;

-- Texto da ficha limpo (private.jupiter_text) e sem nomes de docentes.
create or replace function private.ficha_text(value text)
returns text
language sql
immutable
set search_path = ''
as $$
  select private.redact_people(private.jupiter_text(value));
$$;

-- Igual à da migração anterior, com 20 s de espera por pedido.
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

  perform extensions.http_set_curlopt('CURLOPT_TIMEOUT', '20');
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

-- Os cursos e a grade de cada um. Um curso com grade vazia ou ilegível fica com a grade anterior
-- e entra na contagem do registro; falha de rede derruba a etapa inteira (nada é gravado).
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
  skipped text[] := '{}';
begin
  for entry in
    select value from jsonb_array_elements(
      private.jupiter_call('listar', 'pubListarCursoEntrada', '{"codclg": "3"}'))
  loop
    perform pg_sleep(1.5);
    grade_course := (entry ->> 'codcur') || '-' || (entry ->> 'codhab');
    begin
      grade := private.jupiter_call('listar', 'pubGradeCurricular', jsonb_build_object(
        'codcur', entry ->> 'codcur', 'codhab', entry ->> 'codhab', 'tipo', 'N'));
      if jsonb_typeof(grade) is distinct from 'array' or jsonb_array_length(grade) = 0 then
        raise exception 'grade vazia';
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
    exception when others then
      if sqlerrm ~* 'JupiterWeb respondeu HTTP|timed? ?out|resolve|connect' then
        raise;
      end if;
      skipped := skipped || (grade_course || ' (' || left(sqlerrm, 80) || ')');
    end;
  end loop;

  if saved = 0 then
    raise exception 'nenhuma grade lida: %', coalesce(array_to_string(skipped, '; '), 'o JupiterWeb não listou cursos');
  end if;
  return saved || ' cursos'
    || case when cardinality(skipped) > 0
         then '; com a grade anterior: ' || array_to_string(skipped, '; ') else '' end;
end;
$$;

-- A ficha de uma disciplina, sem nomes de docentes.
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
  if jsonb_typeof(ficha) is distinct from 'object' or private.jupiter_text(ficha ->> 'nomdis') is null then
    raise exception 'ficha sem nome';
  end if;

  -- Só os campos da ficha. Nada de professores ou responsáveis: título seguido de nome vira
  -- "docente" (private.redact_people).
  update public.disciplines set
    name = private.jupiter_text(ficha ->> 'nomdis'),
    credits_class = nullif(ficha ->> 'creaul', '')::smallint,
    credits_work = nullif(ficha ->> 'cretrb', '')::smallint,
    summary = private.ficha_text(ficha ->> 'pgmrsudis'),
    objectives = private.ficha_text(ficha ->> 'objdis'),
    program = private.ficha_text(ficha ->> 'pgmdis'),
    evaluation = private.ficha_text(ficha ->> 'dscmtdavl'),
    criteria = private.ficha_text(ficha ->> 'crtavl'),
    recovery = private.ficha_text(ficha ->> 'dscnorrcp'),
    bibliography = private.ficha_text(ficha ->> 'dscbbgdis'),
    checked_at = now()
  where code = discipline;
end;
$$;

-- Uma rodada da busca: faz a primeira etapa vencida que não foi tentada há pouco, e para.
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
  -- 1. Grades: uma vez por mês; depois de uma tentativa, certa ou errada, 6 horas de espera.
  if not exists (select 1 from public.courses where checked_at > now() - interval '30 days')
    and not exists (select 1 from private.discipline_sync_log
                    where step = 'courses' and ran_at > now() - interval '6 hours') then
    begin
      result := private.sync_course_grades();
      insert into private.discipline_sync_log (step, ok, detail) values ('courses', true, result);
    exception when others then
      result := left(sqlerrm, 500);
      insert into private.discipline_sync_log (step, ok, detail) values ('courses', false, result);
    end;
    return 'grades: ' || result;
  end if;

  -- 2. Catálogo: uma vez por semana; depois de uma tentativa, 24 horas de espera.
  if not exists (select 1 from public.disciplines where listed_at > now() - interval '7 days')
    and not exists (select 1 from private.discipline_sync_log
                    where step = 'catalog' and ran_at > now() - interval '24 hours') then
    begin
      result := private.sync_discipline_catalog();
      insert into private.discipline_sync_log (step, ok, detail) values ('catalog', true, result);
    exception when others then
      result := left(sqlerrm, 500);
      insert into private.discipline_sync_log (step, ok, detail) values ('catalog', false, result);
    end;
    return 'catálogo: ' || result;
  end if;

  -- 3. Fichas: depois de uma falha de rede, uma hora de espera.
  if exists (select 1 from private.discipline_sync_log
             where step = 'ficha' and not ok and ran_at > now() - interval '1 hour'
               and detail ~* 'JupiterWeb respondeu HTTP|timed? ?out|resolve|connect') then
    return 'fichas: esperando, o JupiterWeb falhou há menos de uma hora';
  end if;

  -- Até 5 fichas vencidas por rodada: primeiro as do 1º semestre dos cursos, depois as das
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
      -- JupiterWeb fora do ar: para por agora; a espera acima vale para as próximas rodadas.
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

revoke all on function private.redact_people(text) from public, anon, authenticated;
revoke all on function private.ficha_text(text) from public, anon, authenticated;
revoke all on function private.jupiter_call(text, text, jsonb) from public, anon, authenticated;
revoke all on function private.sync_course_grades() from public, anon, authenticated;
revoke all on function private.sync_discipline_ficha(text) from public, anon, authenticated;
revoke all on function private.sync_disciplines() from public, anon, authenticated;

-- As fichas já copiadas também perdem os nomes.
update public.disciplines set
  summary = private.redact_people(summary),
  objectives = private.redact_people(objectives),
  program = private.redact_people(program),
  evaluation = private.redact_people(evaluation),
  criteria = private.redact_people(criteria),
  recovery = private.redact_people(recovery),
  bibliography = private.redact_people(bibliography)
where checked_at is not null;

-- O mesmo agendamento (o nome substitui o anterior), com 5 minutos de tempo máximo. O
-- statement_timeout padrão do pg_cron (120 s) cancelaria uma rodada lenta sem deixar registro.
select cron.schedule('sync-disciplines', '2,17,32,47 * * * *',
  $$set statement_timeout = '5min'; select private.sync_disciplines()$$);
