-- Horário de cada bandejão em dias letivos, para o Início dizer quais estão abertos agora.
-- Leitura pública; pela API ninguém escreve: só migrações. Ver docs/backend.md (Cardápio dos
-- bandejões).
--
-- Os horários vêm do site antigo (assets/js/dados/bandejoes.js), que os conferiu em outubro de
-- 2026 na página "Bandejão" do Instituto de Física da USP. A tela mostra [A CONFERIR]. Feriados e
-- férias não estão aqui: nesses dias vale o "fechado" do cardápio da USP (public.menus.is_closed).
-- O texto dos horários também está na página Bandejões do guia; mudou um, mude o outro.

create table public.restaurant_hours (
  restaurant_id integer not null references public.restaurants (id),
  -- 0 = domingo, 6 = sábado.
  weekday smallint not null check (weekday between 0 and 6),
  meal text not null check (meal in ('breakfast', 'lunch', 'dinner')),
  opens_at time not null,
  closes_at time not null,
  primary key (restaurant_id, weekday, meal),
  check (closes_at > opens_at)
);

comment on table public.restaurant_hours is
  'Horários dos bandejões em dias letivos, do site antigo, a conferir. Ver docs/backend.md.';

alter table public.restaurant_hours enable row level security;

create policy "Horários dos bandejões são públicos"
  on public.restaurant_hours for select
  to anon, authenticated
  using (true);

-- Central (6): café, almoço e jantar de segunda a sexta; café e almoço aos sábados.
-- Física (8) e Químicas (9): almoço e jantar de segunda a sexta. Prefeitura (7): só almoço.
insert into public.restaurant_hours (restaurant_id, weekday, meal, opens_at, closes_at)
select r, d, meal, opens::time, closes::time
from (values
  (6, 'breakfast', '07:00', '08:30'), (6, 'lunch', '11:00', '14:00'), (6, 'dinner', '17:30', '19:45'),
  (8, 'lunch', '11:00', '14:00'), (8, 'dinner', '17:30', '19:45'),
  (9, 'lunch', '11:00', '14:00'), (9, 'dinner', '17:30', '19:45'),
  (7, 'lunch', '11:00', '14:00')
) as weekdays (r, meal, opens, closes)
cross join generate_series(1, 5) as d
union all
select 6, 6, meal, opens::time, closes::time
from (values ('breakfast', '07:30', '08:30'), ('lunch', '11:00', '13:50')) as saturday (meal, opens, closes);
