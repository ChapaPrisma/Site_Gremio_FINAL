-- Liga a página "Como achar sua sala" do Guia à tela Salas e grade (/guide/rooms).
--
-- NÃO APLICADA EM PRODUÇÃO: a main lê public.pages, e este texto só vale quando a branch
-- feat/migracao-site-antigo virar a principal (depois de 20261220225239_guia_textos_site_antigo.sql,
-- que traz o texto que esta migração completa). Só mexe na página se o primeiro parágrafo dela
-- ainda for o daquela migração e se o link ainda não estiver lá: pode rodar mais de uma vez.

update public.pages
set body = replace(
  body,
  'Para achar a sua turma lá, comece pela sua grade.',
  'Em [Salas e grade](/guide/rooms), você procura a disciplina e vê a sala de cada turma, monta a sua grade sem choque de horário e confere as salas livres agora. Para achar a sua turma direto no USPolis, comece pela sua grade.'
)
where slug = 'salas'
  and body like '%Para achar a sua turma lá, comece pela sua grade.%'
  and body not like '%/guide/rooms%';
