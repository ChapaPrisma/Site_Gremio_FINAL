-- As observações da USP vêm com <br> de HTML ("Cardápio sujeito a modificação.<br><br>**...**").
-- Guardamos quebras de linha comuns, para que site e app não precisem interpretar HTML.

create or replace function private.clean_note(note text)
returns text
language sql
immutable
set search_path = ''
as $$
  select nullif(trim(regexp_replace(note, '<br\s*/?>', E'\n', 'gi')), '');
$$;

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
      private.clean_note(item ->> 'obscdp') as note,
      private.clean_note(item ->> 'obscdpsmn') as week_note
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

revoke all on function private.clean_note(text) from public, anon, authenticated;
revoke all on function private.save_menus(integer, jsonb) from public, anon, authenticated;

-- Corrige o que já foi gravado.
update public.menus
set note = private.clean_note(note), week_note = private.clean_note(week_note)
where note ~* '<br' or week_note ~* '<br';
