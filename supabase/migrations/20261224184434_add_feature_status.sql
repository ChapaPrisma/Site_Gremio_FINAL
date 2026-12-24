-- Em que pé está cada funcionalidade da lista e onde ela mora no site. A tela é /guide/features.
-- Quem muda o estado é o PR que mexe na funcionalidade.

alter table public.features
  add column status text not null default 'review'
    check (status in ('ready', 'partial', 'login', 'review')),
  add column href text check (href ~ '^/');

comment on column public.features.status is
  'ready: pronta; partial: no ar, mas incompleta; login: espera o login; review: em avaliação.';

update public.features f
set status = v.status, href = v.href, note = v.note
from (values
  ('Introdução de cada curso e CA', 'partial', '/guide/cursos', 'As matérias do primeiro semestre e o prédio estão lá. Faltam as dicas de cada CA.'),
  ('Tradições', 'ready', '/guide/tradicoes', 'BichUSP, InterUSP, IntegraPoli e outras.'),
  ('Grupos de extensão', 'ready', '/guide/extension-groups', 'Um azulejo e uma apresentação para cada um.'),
  ('Minerva', 'partial', '/guide/minerva', 'As palestras do ano. Faltam convidados, datas e locais.'),
  ('Apoio ao ingressante', 'ready', '/guide/ingressante', 'BUSP, Bilhete Único, carteirinha, bandejões e como achar a sala.'),
  ('Semana de recepção', 'partial', '/guide/semana-de-recepcao', 'Falta a programação de 2027.'),
  ('Contato', 'partial', '/union/contato', 'Faltam o e-mail, as redes e o horário da sede.'),
  ('Conexão com empresas', 'partial', '/union/partners', 'O que uma empresa pode apoiar. Falta o canal de contato.'),
  ('Transparência de contas', 'login', '/union/transparency', 'A página soma os lançamentos; a diretoria lança depois do login.'),
  ('Transparência de RDs', 'partial', '/union/representacao', 'Faltam os colegiados e as vagas de aluno em cada um.'),
  ('Cardápio dos bandejões', 'ready', '/menu', 'Dos quatro bandejões, direto da USP.'),
  ('Situação das salas', 'ready', '/guide/rooms', 'As salas livres agora. A reserva é feita no USPolis.'),
  ('Ônibus ao vivo', 'partial', '/guide/buses', 'Trajetos, paradas e intervalos. A posição ao vivo espera a chave da SPTrans.'),
  ('Calendário', 'partial', '/agenda', 'O Calendário Escolar da USP. As datas das entidades entram depois do login.'),
  ('Datas e resultados das entidades', 'login', '/guide/sports', 'O placar está pronto; quem lança os jogos são as entidades.'),
  ('Área da atlética', 'partial', '/guide/sports', 'Modalidades, campeonatos e placar. Faltam treinos e contatos.'),
  ('Notificações', 'login', '/agenda', 'Por enquanto, a Agenda exporta as datas com alarme para o calendário do celular.'),
  ('Mapa de problemas', 'login', '/guide/problems', 'O mapa está no ar; registrar um problema espera o login.'),
  ('Ex-alunos', 'partial', '/union/alumni', 'O azulejo de cada turma está no ar. Achar colegas espera o login.'),
  ('Vagas de estágio', 'login', '/union/partners', 'O mural está pronto; a diretoria publica depois do login.'),
  ('Loja de artigos do Grêmio', 'login', '/union/shop', 'Por enquanto, dá para desenhar a camiseta que você queria.')
) as v (title, status, href, note)
where f.title = v.title;
