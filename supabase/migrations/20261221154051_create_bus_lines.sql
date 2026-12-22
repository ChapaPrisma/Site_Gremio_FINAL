-- Circulares: as linhas de ônibus que entram na Cidade Universitária, com o trajeto e as paradas
-- no trecho do mapa (campus e caminho até o Metrô Butantã). Ver docs/backend.md (Circulares).
-- Leitura pública; pela API ninguém escreve: só migrações.
-- Os textos são escritos à mão. O trajeto e as paradas (directions) vêm do GTFS da SPTrans,
-- pelo SQL que scripts/circulares/gtfs.mjs gera (o primeiro está na migração
-- seed_bus_lines_directions). A posição ao vivo não fica aqui: vem da
-- Edge Function `bus-positions`, que consulta o Olho Vivo da SPTrans na hora.

create table public.bus_lines (
  -- Letreiro e tipo da linha, como no GTFS e no Olho Vivo: "8084-10".
  id text primary key check (id ~ '^[0-9A-Z]{4}-[0-9]{2}$'),
  name text not null check (length(trim(name)) > 0),
  -- weekday: circulares de segunda a sexta; weekend: fins de semana, feriados e madrugadas;
  -- other: linhas comuns que também entram no campus. A tela agrupa por aqui.
  line_group text not null check (line_group in ('weekday', 'weekend', 'other')),
  -- Ordem dentro do grupo.
  position smallint not null,
  days text not null check (length(trim(days)) > 0),
  hours text not null check (length(trim(hours)) > 0),
  -- Intervalo entre ônibus durante o dia; vazio quando não se sabe.
  frequency text check (frequency is null or length(trim(frequency)) > 0),
  -- Por onde a linha passa no campus, em uma ou duas frases.
  summary text not null check (length(trim(summary)) > 0),
  -- Um item por sentido: {headsign, segments: [[[lat, lon], ...], ...], stops: [{name, lat, lon}]}.
  -- Só o trecho dentro do mapa. Gerado por scripts/circulares/gtfs.mjs.
  directions jsonb not null default '[]'::jsonb check (jsonb_typeof(directions) = 'array'),
  -- Quando o trajeto foi gerado e até quando vale o GTFS de onde ele veio.
  gtfs_generated_on date,
  gtfs_valid_until date
);

comment on table public.bus_lines is
  'Linhas de ônibus que entram na Cidade Universitária. Trajetos do GTFS da SPTrans (scripts/circulares/gtfs.mjs). Ver docs/backend.md.';

alter table public.bus_lines enable row level security;

create policy "Linhas de ônibus são públicas"
  on public.bus_lines for select
  to anon, authenticated
  using (true);

-- Textos trazidos do site antigo e conferidos com as paradas do GTFS de dezembro de 2026.
-- Horário e intervalo das linhas de segunda a sexta: do GTFS (frequencies.txt), arredondados
-- à hora. O GTFS não traz o horário de fim de semana: esses textos vêm do site antigo, que
-- citava a Prefeitura do Campus e o Jornal da USP, e ficam marcados para conferir.
insert into public.bus_lines (id, name, line_group, position, days, hours, frequency, summary) values
  ('8084-10', 'Metrô Butantã ↔ Cidade Universitária', 'weekday', 1, 'Segunda a sexta', 'Cerca de 5h à 1h', 'A cada 8 a 12 min, das 7h às 20h',
   'Volta de sentido único a partir do Metrô Butantã: passa pela Educação, pelo CrUSP e pela Reitoria, para no Biênio da Poli e volta pela Geociências, pela Letras e pelo Instituto Butantã.'),
  ('8082-10', 'Cidade Universitária ↔ Metrô Butantã', 'weekday', 2, 'Segunda a sexta', 'Cerca de 4h às 2h', 'A cada 12 a 30 min, das 7h às 20h',
   'Na ida, pela Raia Olímpica, Mecânica II e IPT até a Física e a Vila Indiana. Na volta, passa pela Parada Civil, Metalurgia, Mecânica I e Hidráulica, pela Praça do Relógio e pela estação da CPTM.'),
  ('8083-10', 'Cidade Universitária ↔ Metrô Butantã', 'weekday', 3, 'Segunda a sexta', 'Cerca de 4h às 3h', 'A cada 15 a 30 min, das 7h às 20h',
   'O lado oeste do campus: Farmácia e Química, Vila Indiana, Hospital Universitário, São Remo e Odontologia. Não passa pela Poli.'),
  ('8085-10', 'Circular USP', 'weekday', 4, 'Segunda a sexta', 'Cerca de 4h às 2h', 'A cada 20 a 30 min, das 7h às 20h',
   'Volta só dentro do campus, sem ir ao Metrô: Hospital Universitário, Geociências, Letras, CPTM, Reitoria, Biênio da Poli e Odontologia.'),
  ('8012-10', 'Metrô Butantã ↔ Cidade Universitária', 'weekend', 1, 'Sábados, domingos, feriados e madrugadas [A CONFERIR: dias em que roda]', 'Fim de semana: quase o dia todo [A CONFERIR: horário de fim de semana]', null,
   'Faz o papel dos circulares quando os de segunda a sexta não rodam. Vai pela Reitoria e pelo Biênio até o Hospital Universitário e volta pela Parada Civil, Metalurgia, Mecânica e Praça do Relógio.'),
  ('8022-10', 'Metrô Butantã ↔ Cidade Universitária', 'weekend', 2, 'Sábados, domingos, feriados e madrugadas [A CONFERIR: dias em que roda]', 'Fim de semana: quase o dia todo [A CONFERIR: horário de fim de semana]', null,
   'A outra linha de fim de semana: vai pela Raia Olímpica, Mecânica II e IPT até o Hospital Universitário e volta pela Física, Farmácia e Química e Instituto Butantã.'),
  ('177H-10', 'Metrô Santana ↔ Cidade Universitária', 'other', 1, 'Todos os dias [A CONFERIR: o GTFS só traz o horário de segunda a sexta]', 'Segunda a sexta: cerca de 4h às 2h', 'A cada 15 a 30 min, das 7h às 20h',
   'Liga a Zona Norte à USP, passando pelo centro. No campus, passa pela Reitoria e pelo Biênio e termina no Terminal USP, ao lado da Parada Civil.'),
  ('701U-10', 'Metrô Santana ↔ Cidade Universitária', 'other', 2, 'Segunda a sexta', 'Cerca de 4h à 1h', 'A cada 20 a 30 min, das 7h às 20h',
   'Outra ligação com o Metrô Santana. No campus, dá a volta pelo Hospital Universitário e pela Praça do Relógio e sai pela Metalurgia, Mecânica e Biênio.'),
  ('702U-10', 'Terminal Parque Dom Pedro II ↔ Cidade Universitária', 'other', 3, 'Todos os dias [A CONFERIR: o GTFS só traz o horário de segunda a sexta]', 'Segunda a sexta: cerca de 4h à meia-noite', 'A cada 12 a 20 min, das 7h às 20h',
   'Liga o centro à USP, com o mesmo caminho da 701U dentro do campus.');
