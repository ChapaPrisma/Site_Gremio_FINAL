-- Funcionalidades pensadas para o site (espelha docs/escopo.md). Usada pela prova de conceito.
-- Aplicada no projeto Supabase "site-gremio" em 2026-12-18.
create table public.features (
  id bigint generated always as identity primary key,
  category_position smallint not null,
  category text not null,
  title text not null,
  note text,
  under_review boolean not null default false,
  position smallint not null
);

alter table public.features enable row level security;

-- Qualquer pessoa pode ler; ninguém escreve pela API (só por migração).
create policy "features are readable by everyone"
  on public.features for select
  to anon, authenticated
  using (true);

insert into public.features (category_position, category, title, note, under_review, position) values
  (1, 'Conteúdo', 'Introdução de cada curso e CA', 'Matérias difíceis, como se organizar no começo. Depende de cada CA.', false, 1),
  (1, 'Conteúdo', 'Tradições', null, false, 2),
  (1, 'Conteúdo', 'Grupos de extensão', 'Uma apresentação de cada um.', false, 3),
  (1, 'Conteúdo', 'Minerva', 'Grandes palestras do ano organizadas pelo Grêmio.', false, 4),
  (1, 'Conteúdo', 'Apoio ao ingressante', 'BUSP, Bilhete Único, carteirinha, bandejões e como achar a sala no USPolis.', false, 5),
  (1, 'Conteúdo', 'Semana de recepção', null, false, 6),
  (1, 'Conteúdo', 'Fujas', 'Material de estudo, com links para vídeos.', false, 7),
  (1, 'Conteúdo', 'Contato', null, false, 8),
  (1, 'Conteúdo', 'Conexão com empresas', 'Parcerias já feitas e como uma empresa pode entrar em contato.', false, 9),
  (1, 'Conteúdo', 'Transparência de contas', null, false, 10),
  (1, 'Conteúdo', 'Transparência de RDs', null, false, 11),
  (2, 'Dados externos', 'Cardápio dos bandejões', null, false, 1),
  (2, 'Dados externos', 'Situação das salas', 'Para reservar pelo USPolis. Depende da diretoria.', false, 2),
  (2, 'Dados externos', 'Ônibus ao vivo', 'Falta confirmar a fonte dos dados.', false, 3),
  (3, 'Publicado pelas entidades', 'Calendário', 'Eventos, atlética, PS, matrícula, provas.', false, 1),
  (3, 'Publicado pelas entidades', 'Datas e resultados das entidades', 'Extensão, atlética e CAs publicam datas e resultados de jogos.', false, 2),
  (3, 'Publicado pelas entidades', 'Área da atlética', null, false, 3),
  (4, 'Recursos por usuário', 'Notificações', 'A pessoa escolhe o que acompanhar.', false, 1),
  (4, 'Recursos por usuário', 'Mapa de problemas', 'Pins para mapear as necessidades do campus.', false, 2),
  (4, 'Recursos por usuário', 'Ex-alunos', 'Perfis organizados por turma. A se pensar.', false, 3),
  (4, 'Recursos por usuário', 'Vagas de estágio', 'De empresas amigas.', false, 4),
  (5, 'Loja', 'Loja de artigos do Grêmio', null, false, 1),
  (5, 'Loja', 'Pagar de antemão e retirar no Triedro', null, true, 2);
