-- Páginas de conteúdo: textos que o Grêmio escreve e atualiza de vez em quando
-- (apoio ao ingressante, tradições, contato...). O texto é Markdown, num subconjunto
-- simples (ver docs/backend.md). Por enquanto só leitura pela API: quem edita é a Tech,
-- pelo painel do Supabase. Com o login, cada entidade passa a editar as suas páginas.

create table public.pages (
  slug text primary key check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  -- Página-mãe, para montar o guia em níveis. Nula nas páginas da primeira tela do guia.
  parent_slug text references public.pages (slug) on update cascade on delete restrict,
  -- Ordem entre as páginas irmãs.
  position smallint not null default 0,
  title text not null check (length(trim(title)) > 0),
  -- Resumo de uma ou duas frases: aparece na lista do guia, em buscadores e na prévia de links.
  description text not null check (length(trim(description)) >= 20),
  body text not null default '',
  updated_at timestamptz not null default now(),
  check (parent_slug is distinct from slug)
);

create index pages_parent_slug_idx on public.pages (parent_slug);

comment on table public.pages is
  'Páginas de conteúdo do site e do app. body em Markdown; ver docs/backend.md.';

-- updated_at muda sozinho a cada edição, para a tela mostrar quando o texto foi revisto.
create function private.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

revoke execute on function private.touch_updated_at() from public, anon, authenticated;

create trigger pages_touch_updated_at
  before update on public.pages
  for each row execute function private.touch_updated_at();

alter table public.pages enable row level security;

create policy "Páginas são públicas"
  on public.pages for select
  to anon, authenticated
  using (true);

-- Estrutura inicial. Nada de fatos inventados: o que o Grêmio ainda não informou fica
-- como [A PREENCHER: ...], visível, para ser completado pelo painel.
insert into public.pages (slug, parent_slug, position, title, description, body) values
('ingressante', null, 1, 'Guia do ingressante',
 'O que todo bixo precisa saber para começar na Poli: documentos, bandejões, salas e semana de recepção.',
 E'Acabou de entrar na Poli? Comece por aqui. Cada assunto tem uma página própria, listada abaixo.\n\n[A PREENCHER: uma apresentação curta do Grêmio para quem acabou de entrar.]'),
('cursos', null, 2, 'Cursos e CAs',
 'Uma introdução a cada curso da Poli e ao centro acadêmico de cada um.',
 E'[A PREENCHER: a lista de cursos e CAs. Cada CA pode ganhar uma página própria, com as matérias mais difíceis e dicas para se organizar no começo.]'),
('tradicoes', null, 3, 'Tradições',
 'As tradições da Poli e do Grêmio, e a história por trás de cada uma.',
 E'[A PREENCHER: as tradições, uma por seção.]'),
('extensao', null, 4, 'Grupos de extensão',
 'Uma apresentação de cada grupo de extensão da Poli e de como participar.',
 E'[A PREENCHER: os grupos de extensão, um por seção, com o que fazem e como entrar.]'),
('minerva', null, 5, 'Minerva',
 'As grandes palestras do ano organizadas pelo Grêmio Politécnico.',
 E'[A PREENCHER: o que é a Minerva, as próximas palestras e onde acompanhar.]'),
('parcerias', null, 6, 'Conexão com empresas',
 'As parcerias do Grêmio com empresas e como uma empresa pode entrar em contato.',
 E'## O que já foi feito\n\n[A PREENCHER: parcerias anteriores.]\n\n## Como entrar em contato\n\n[A PREENCHER: canal de contato para empresas.]'),
('contato', null, 7, 'Contato',
 'Como falar com o Grêmio Politécnico: canais, redes sociais e onde nos encontrar.',
 E'[A PREENCHER: e-mail, redes sociais e onde fica a sede do Grêmio.]');

insert into public.pages (slug, parent_slug, position, title, description, body) values
('semana-de-recepcao', 'ingressante', 1, 'Semana de recepção',
 'A programação da semana de recepção dos ingressantes da Poli e como participar.',
 E'## Programação\n\n[A PREENCHER: datas e atividades.]\n\n## Como participar\n\n[A PREENCHER: inscrição, se houver, e o que levar.]'),
('documentos', 'ingressante', 2, 'BUSP, Bilhete Único e carteirinha',
 'Como pedir o BUSP, o Bilhete Único de estudante e a carteirinha da USP.',
 E'## BUSP\n\n[A PREENCHER: o que é e como pedir.]\n\n## Bilhete Único de estudante\n\n[A PREENCHER: como pedir e onde.]\n\n## Carteirinha da USP\n\n[A PREENCHER: como pedir e quanto tempo leva.]'),
('bandejoes', 'ingressante', 3, 'Bandejões',
 'Onde ficam os bandejões da Cidade Universitária, como pagar e como ver o cardápio do dia.',
 E'O cardápio do dia de cada bandejão está na aba [Cardápio](/menu).\n\n## Onde ficam\n\n- **Central**: [A PREENCHER: onde fica e como chegar]\n- **Física**: [A PREENCHER: onde fica e como chegar]\n- **Químicas**: [A PREENCHER: onde fica e como chegar]\n- **Prefeitura**: [A PREENCHER: onde fica e como chegar]\n\n## Horários\n\n[A PREENCHER: horários de almoço e jantar.]\n\n## Como pagar\n\n[A PREENCHER: preço e formas de pagamento.]'),
('salas', 'ingressante', 4, 'Como achar sua sala',
 'Como descobrir no USPolis em que sala vai ser cada aula.',
 E'[A PREENCHER: passo a passo no USPolis, com o endereço do site.]');
