-- Agenda: as datas que importam na Poli, por trilha (calendário da USP; no futuro, provas,
-- Atlética, CAs e grupos de extensão). Leitura pública; ninguém escreve pela API. Por
-- enquanto as datas entram por migração; com o login, cada entidade vai cadastrar as suas
-- (decisão 0004). Ver docs/backend.md.

create table public.events (
  id bigint generated always as identity primary key,
  -- Nome da trilha, como aparece no filtro: "Aulas, feriados e recessos".
  track text not null check (length(trim(track)) > 0),
  title text not null check (length(trim(title)) > 0),
  -- Datas de dia inteiro, no calendário de São Paulo. Num evento de um dia só, ends_on = starts_on.
  starts_on date not null,
  ends_on date not null,
  -- Prazo que, perdido, custa a vaga, a matrícula ou a disciplina, e o início e o fim das
  -- aulas. Aparece em destaque e ganha alarme no arquivo .ics.
  important boolean not null default false,
  -- Detalhe curto: horário, a quem vale, a critério de quem.
  note text check (note is null or length(trim(note)) > 0),
  -- De onde vem a data. Toda data tem fonte.
  source_name text not null check (length(trim(source_name)) > 0),
  source_url text check (source_url is null or source_url ~ '^https://'),
  check (ends_on >= starts_on),
  unique (track, starts_on, title)
);

comment on table public.events is
  'Datas da Agenda, por trilha. Dia inteiro, fuso de São Paulo. Ver docs/backend.md.';

alter table public.events enable row level security;

create policy "Datas da agenda são públicas"
  on public.events for select
  to anon, authenticated
  using (true);

-- Calendário Escolar 2027 da Pró-Reitoria de Graduação da USP, conferido data a data no PDF.
insert into public.events (track, title, starts_on, ends_on, important, note, source_name, source_url)
select track, title, starts_on::date, ends_on::date, important, note,
  'Calendário Escolar 2027 da Pró-Reitoria de Graduação da USP',
  'https://prg.usp.br/wp-content/uploads/Calendario-Escolar-2027.pdf'
from (values
  ('Aulas, feriados e recessos', 'Recuperação do 2º semestre de 2026', '2027-01-25', '2027-02-01', false, 'A Unidade pode prorrogar o fim do período.'),
  ('Aulas, feriados e recessos', 'Aniversário de São Paulo (feriado municipal)', '2027-01-25', '2027-01-25', false, null),
  ('Aulas, feriados e recessos', 'Início das aulas do 1º semestre', '2027-03-01', '2027-03-01', true, null),
  ('Aulas, feriados e recessos', 'Semana Santa: não haverá aula', '2027-03-22', '2027-03-27', false, null),
  ('Aulas, feriados e recessos', 'Tiradentes: não haverá aula', '2027-04-21', '2027-04-21', false, null),
  ('Aulas, feriados e recessos', 'Dia do Trabalho: não haverá aula', '2027-05-01', '2027-05-01', false, null),
  ('Aulas, feriados e recessos', 'Corpus Christi e recesso: não haverá aula', '2027-05-27', '2027-05-29', false, null),
  ('Aulas, feriados e recessos', 'Encerramento das aulas do 1º semestre', '2027-07-07', '2027-07-07', true, null),
  ('Aulas, feriados e recessos', 'Feriado estadual', '2027-07-09', '2027-07-09', false, null),
  ('Aulas, feriados e recessos', 'Recuperação do 1º semestre', '2027-07-19', '2027-07-23', false, 'A Unidade pode prorrogar o fim do período.'),
  ('Aulas, feriados e recessos', 'Início das aulas do 2º semestre', '2027-08-02', '2027-08-02', true, null),
  ('Aulas, feriados e recessos', 'Semana da Pátria: não haverá aula', '2027-09-06', '2027-09-11', false, null),
  ('Aulas, feriados e recessos', 'Nossa Senhora Aparecida e recesso: não haverá aula', '2027-10-11', '2027-10-12', false, null),
  ('Aulas, feriados e recessos', 'Consagração ao Funcionário Público e recesso: não haverá aula', '2027-10-28', '2027-10-30', false, null),
  ('Aulas, feriados e recessos', 'Finados e recesso: não haverá aula', '2027-11-01', '2027-11-02', false, null),
  ('Aulas, feriados e recessos', 'Proclamação da República: não haverá aula', '2027-11-15', '2027-11-15', false, null),
  ('Aulas, feriados e recessos', 'Dia Nacional de Zumbi e da Consciência Negra: não haverá aula', '2027-11-20', '2027-11-20', false, null),
  ('Aulas, feriados e recessos', 'Encerramento das aulas do 2º semestre', '2027-12-13', '2027-12-13', true, null),

  ('Matrícula e prazos no Júpiter', '2ª e última interação de matrícula (1º semestre)', '2027-01-11', '2027-01-18', true, null),
  ('Matrícula e prazos no Júpiter', 'Exclusão de disciplinas no Júpiter (1º semestre)', '2027-02-01', '2027-02-02', false, 'Para as Unidades participantes.'),
  ('Matrícula e prazos no Júpiter', 'Requerimento e retificação de matrícula (1º semestre)', '2027-02-15', '2027-02-22', false, 'A critério da Unidade: confira os prazos da Poli.'),
  ('Matrícula e prazos no Júpiter', 'Último dia para trancar disciplinas (1º semestre)', '2027-04-05', '2027-04-05', true, null),
  ('Matrícula e prazos no Júpiter', '1ª interação de matrícula (2º semestre)', '2027-06-21', '2027-06-28', true, 'É preciso se inscrever em pelo menos uma das interações. A 1ª conta para a seleção das turmas do período ideal.'),
  ('Matrícula e prazos no Júpiter', '2ª e última interação de matrícula (2º semestre)', '2027-07-05', '2027-07-12', true, null),
  ('Matrícula e prazos no Júpiter', 'Exclusão de disciplinas no Júpiter (2º semestre)', '2027-07-19', '2027-07-20', false, 'Para as Unidades participantes.'),
  ('Matrícula e prazos no Júpiter', 'Requerimento e retificação de matrícula (2º semestre)', '2027-07-26', '2027-08-02', false, 'A critério da Unidade: confira os prazos da Poli.'),
  ('Matrícula e prazos no Júpiter', 'Último dia para trancar disciplinas (2º semestre)', '2027-09-13', '2027-09-13', true, null),
  ('Matrícula e prazos no Júpiter', '1ª interação de matrícula (1º semestre de 2028)', '2027-11-29', '2027-12-06', true, 'É preciso se inscrever em pelo menos uma das interações. A 1ª conta para a seleção das turmas do período ideal.'),

  ('Ingressantes pela Fuvest', 'Pré-matrícula virtual: 1ª chamada', '2027-01-28', '2027-02-02', true, 'Etapa obrigatória. Das 8h do dia 28 às 12h de 2 de fevereiro. Quem entrou por ENEM-USP, Provão Paulista ou Medalhistas segue o próprio edital.'),
  ('Ingressantes pela Fuvest', 'Pré-matrícula virtual: 2ª chamada', '2027-02-12', '2027-02-16', true, 'Etapa obrigatória. Das 8h do dia 12 às 12h do dia 16.'),
  ('Ingressantes pela Fuvest', 'Pré-matrícula virtual: 3ª chamada', '2027-02-22', '2027-02-23', true, 'Etapa obrigatória. Das 8h do dia 22 às 12h do dia 23.'),
  ('Ingressantes pela Fuvest', 'Efetivação da matrícula virtual (1ª a 3ª chamadas)', '2027-02-26', '2027-03-03', true, 'Etapa obrigatória. Das 8h do dia 26 às 12h de 3 de março.'),
  ('Ingressantes pela Fuvest', 'Lista de espera: manifestação de interesse na vaga', '2027-03-01', '2027-03-02', true, 'No site da Fuvest. Das 8h do dia 1º às 12h do dia 2.'),
  ('Ingressantes pela Fuvest', 'Pré-matrícula virtual: 1ª lista de espera', '2027-03-10', '2027-03-11', true, 'Etapa obrigatória. Das 8h do dia 10 às 12h do dia 11.'),
  ('Ingressantes pela Fuvest', 'Pré-matrícula virtual: 2ª lista de espera', '2027-03-17', '2027-03-18', true, 'Etapa obrigatória. Das 8h do dia 17 às 12h do dia 18.'),
  ('Ingressantes pela Fuvest', 'Pré-matrícula virtual: 3ª lista de espera', '2027-03-24', '2027-03-25', true, 'Etapa obrigatória. Das 8h do dia 24 às 12h do dia 25.'),
  ('Ingressantes pela Fuvest', 'Efetivação da matrícula virtual (listas de espera)', '2027-03-30', '2027-04-01', true, 'Etapa obrigatória. Das 8h do dia 30 às 12h de 1º de abril.')
) as source (track, title, starts_on, ends_on, important, note);
