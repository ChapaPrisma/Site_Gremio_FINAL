-- Cardápio dos bandejões da Cidade Universitária.
--
-- De onde vem: a mesma chamada que a página pública de cardápio da USP faz
-- (uspdigital.usp.br/rucard/Jsp/cardapioSAS.jsp). Não pede login nem chave. A USP só
-- publica a semana corrente, então guardamos aqui o que ela publicou.
--
-- Como chega: uma função no banco (private.sync_menus) busca o cardápio de cada
-- restaurante e grava em public.menus. O pg_cron a roda a cada 3 horas (migração
-- seguinte). Site e app só leem as tabelas: nunca falam com a USP.

create extension if not exists http with schema extensions;

-- Funções e registros internos ficam fora do schema public, que é o exposto pela API.
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

-- Restaurantes que o site mostra. O id é o código do restaurante na USP.
-- Endereço, horários e como chegar entram depois, como conteúdo do Grêmio.
create table public.restaurants (
  id integer primary key,
  name text not null,
  position smallint not null,
  -- Última vez que a busca do cardápio deste restaurante deu certo.
  menu_checked_at timestamptz
);

insert into public.restaurants (id, name, position) values
  (6, 'Central', 1),
  (8, 'Física', 2),
  (9, 'Químicas', 3),
  (7, 'Prefeitura', 4);

-- Uma linha por restaurante, dia e refeição.
create table public.menus (
  restaurant_id integer not null references public.restaurants (id),
  date date not null,
  meal text not null check (meal in ('lunch', 'dinner')),
  -- Cada linha do cardápio, na ordem da USP. Vazio quando o restaurante está fechado.
  items text[] not null,
  is_closed boolean not null,
  calories integer,
  -- Observação da refeição e da semana, como a USP publica ("Cardápio sujeito a modificação.").
  note text,
  week_note text,
  -- Quando o cardápio desta refeição mudou pela última vez.
  updated_at timestamptz not null default now(),
  primary key (restaurant_id, date, meal)
);

create index menus_date_idx on public.menus (date);

alter table public.restaurants enable row level security;
alter table public.menus enable row level security;

-- Leitura pública; ninguém escreve pela API. Só a função de sincronização escreve.
create policy "restaurants are readable by everyone"
  on public.restaurants for select to anon, authenticated using (true);
create policy "menus are readable by everyone"
  on public.menus for select to anon, authenticated using (true);

-- Registro de cada busca, para descobrir quando a USP falhou ou mudou o formato.
-- Fica no schema private: não aparece na API.
create table private.menu_sync_log (
  id bigint generated always as identity primary key,
  ran_at timestamptz not null default now(),
  restaurant_id integer not null,
  ok boolean not null,
  rows_received integer,
  detail text
);

alter table private.menu_sync_log enable row level security;

-- Transforma a resposta da USP em JSON. A página da USP usa DWR, que responde com
-- JavaScript: dwr.engine.remote.handleCallback("0","0",[{cdpdia:"...",tiprfi:"A",...}]);
-- O que está entre colchetes é quase JSON: só faltam aspas nos nomes dos campos.
create or replace function private.parse_menu_response(body text)
returns jsonb
language plpgsql
immutable
set search_path = ''
as $$
declare
  list text;
begin
  list := substring(body from 'handleCallback\("0","0",(\[.*\])\);');
  if list is null then
    raise exception 'resposta sem cardápio: %', left(body, 300);
  end if;
  -- Põe aspas nos nomes dos campos: {cdpdia: vira {"cdpdia":
  list := regexp_replace(list, '([{,])([A-Za-z_][A-Za-z0-9_]*):', '\1"\2":', 'g');
  return list::jsonb;
end;
$$;

-- Grava a lista de um restaurante. Só atualiza a linha quando o cardápio mudou, para
-- que updated_at diga quando a USP mudou algo, e não quando a busca rodou.
create or replace function private.save_menus(restaurant integer, list jsonb)
returns integer
language sql
set search_path = ''
as $$
  with parsed as (
    select
      to_date(item ->> 'dtarfi', 'DD/MM/YYYY') as date,
      case item ->> 'tiprfi' when 'A' then 'lunch' when 'J' then 'dinner' end as meal,
      coalesce(trim(item ->> 'cdpdia'), '') as text,
      nullif((item ->> 'vlrclorfi')::numeric, 0)::integer as calories,
      nullif(trim(item ->> 'obscdp'), '') as note,
      nullif(trim(item ->> 'obscdpsmn'), '') as week_note
    from jsonb_array_elements(list) as item
    where item ->> 'tiprfi' in ('A', 'J') and item ->> 'dtarfi' is not null
  ),
  saved as (
    insert into public.menus (restaurant_id, date, meal, items, is_closed, calories, note, week_note)
    select
      restaurant,
      date,
      meal,
      case
        when upper(text) in ('', 'FECHADO') then '{}'::text[]
        else array(
          select trim(line)
          from unnest(string_to_array(text, '<br>')) as line
          where trim(line) <> ''
        )
      end,
      upper(text) in ('', 'FECHADO'),
      calories,
      note,
      week_note
    from parsed
    on conflict (restaurant_id, date, meal) do update set
      items = excluded.items,
      is_closed = excluded.is_closed,
      calories = excluded.calories,
      note = excluded.note,
      week_note = excluded.week_note,
      updated_at = now()
    where (menus.items, menus.is_closed, menus.calories, menus.note, menus.week_note)
      is distinct from
      (excluded.items, excluded.is_closed, excluded.calories, excluded.note, excluded.week_note)
    returning 1
  )
  select count(*)::integer from saved;
$$;

-- Busca o cardápio de todos os restaurantes. Um restaurante que falha não impede os
-- outros: o erro vai para private.menu_sync_log e o cardápio antigo continua no ar.
create or replace function private.sync_menus()
returns void
language plpgsql
set search_path = ''
as $$
declare
  restaurant record;
  response extensions.http_response;
  list jsonb;
  request_body text;
begin
  perform extensions.http_set_curlopt('CURLOPT_TIMEOUT', '20');

  for restaurant in select id from public.restaurants order by id loop
    begin
      -- O mesmo pedido que a página pública da USP faz (protocolo DWR, em texto puro).
      request_body := concat_ws(E'\n',
        'callCount=1',
        'windowName=',
        'nextReverseAjaxIndex=0',
        'c0-scriptName=CardapioControleDWR',
        'c0-methodName=obterCardapioRestUSP',
        'c0-id=0',
        'c0-param0=string:' || restaurant.id,
        'batchId=0',
        'instanceId=0',
        'page=%2Frucard%2FJsp%2FcardapioSAS.jsp%3Fcodrtn%3D' || restaurant.id,
        'scriptSessionId=',
        '');

      response := extensions.http_post(
        'https://uspdigital.usp.br/rucard/dwr/call/plaincall/CardapioControleDWR.obterCardapioRestUSP.dwr',
        request_body,
        'text/plain');

      if response.status <> 200 then
        raise exception 'USP respondeu HTTP %', response.status;
      end if;

      list := private.parse_menu_response(response.content);

      insert into private.menu_sync_log (restaurant_id, ok, rows_received, detail)
      values (
        restaurant.id,
        true,
        jsonb_array_length(list),
        private.save_menus(restaurant.id, list) || ' refeições novas ou alteradas');

      update public.restaurants set menu_checked_at = now() where id = restaurant.id;
    exception when others then
      insert into private.menu_sync_log (restaurant_id, ok, detail)
      values (restaurant.id, false, left(sqlerrm, 500));
    end;
  end loop;

  -- O registro só serve para diagnóstico recente.
  delete from private.menu_sync_log where ran_at < now() - interval '30 days';
end;
$$;

revoke all on function private.parse_menu_response(text) from public, anon, authenticated;
revoke all on function private.save_menus(integer, jsonb) from public, anon, authenticated;
revoke all on function private.sync_menus() from public, anon, authenticated;
