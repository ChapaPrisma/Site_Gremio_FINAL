-- Grupos de extensão e coletivos da Poli, com o que cada um faz e os seus links (site e redes).
-- Leitura pública; pela API ninguém escreve. Ver docs/backend.md (Grupos de extensão).
--
-- Depois do login (decisão 0004), cada grupo vai editar a própria linha: o slug é o identificador
-- estável que a tabela de papéis por entidade vai referenciar ("pessoa X é membro do grupo Y").
-- A área continua com o Grêmio. Por isso não há coluna de autor nem de contato aqui: nenhum dado
-- de pessoa, só da entidade.
--
-- A lista vem do site antigo (assets/js/dados/extensoes.js), que conferiu os grupos em outubro de
-- 2026 na lista de grupos credenciados da Poli, nos sites dos grupos e no Jornal da USP. A tela
-- mostra o marcador [A CONFERIR]. As logos não vieram (direitos e identidade visual em aberto).

create table public.extension_groups (
  -- Endereço e identificador do grupo: "baja". Só minúsculas, números e hífen.
  slug text primary key check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null check (length(trim(name)) between 2 and 80),
  -- A tela agrupa por área, em ordem alfabética.
  area text not null check (area in (
    'Equipes de competição', 'Tecnologia e estudo', 'Mercado e empreendedorismo',
    'Impacto social e educação', 'Cultura e internacional', 'Coletivos')),
  -- O que o grupo faz, em uma ou duas frases.
  summary text not null check (length(trim(summary)) between 10 and 300),
  -- Links públicos do grupo. Só https.
  site_url text check (site_url ~ '^https://'),
  instagram_url text check (instagram_url ~ '^https://www\.instagram\.com/'),
  youtube_url text check (youtube_url ~ '^https://www\.youtube\.com/'),
  updated_at timestamptz not null default now()
);

comment on table public.extension_groups is
  'Grupos de extensão e coletivos da Poli, com links. Cada grupo vai editar a sua linha depois do login. Ver docs/backend.md.';

alter table public.extension_groups enable row level security;

create policy "Grupos de extensão são públicos"
  on public.extension_groups for select
  to anon, authenticated
  using (true);

insert into public.extension_groups (slug, name, area, summary, site_url, instagram_url, youtube_url) values
  ('baja', 'Equipe Poli de Baja', 'Equipes de competição', 'Projeta, constrói e testa carros off-road para a competição Baja SAE.', 'https://www.equipepoli.com.br/', 'https://www.instagram.com/polibaja/', 'https://www.youtube.com/user/EquipePoli'),
  ('poli-racing', 'Equipe Poli Racing', 'Equipes de competição', 'Carros do tipo fórmula para a Fórmula SAE, do projeto à pista.', null, 'https://www.instagram.com/equipepoliracing/', null),
  ('keep-flying', 'Keep Flying', 'Equipes de competição', 'A equipe de aerodesign da Poli, com aviões radiocontrolados para a SAE AeroDesign.', null, 'https://www.instagram.com/keepflyingpoliusp/', 'https://www.youtube.com/@polikf'),
  ('jupiter', 'Projeto Jupiter', 'Equipes de competição', 'Foguetes projetados, construídos e lançados pelos alunos.', 'https://www.projetojupiter.com/', 'https://www.instagram.com/projetojupiter/', null),
  ('polisat', 'PoliSat', 'Equipes de competição', 'CubeSats e outras soluções espaciais, da concepção da missão à eletrônica embarcada.', null, 'https://www.instagram.com/polisat.usp/', null),
  ('thunderatz', 'ThundeRatz', 'Equipes de competição', 'Robótica de competição, com robôs que enfrentam outros robôs em torneios no Brasil e fora dele.', 'https://thunderatz.org/', 'https://www.instagram.com/thunderatz/', 'https://www.youtube.com/c/thunderatz'),
  ('skyrats', 'Skyrats', 'Equipes de competição', 'Drones autônomos para competições nacionais e internacionais, com alunos de vários institutos da USP.', 'https://skyrats.com.br/', 'https://www.instagram.com/skyrats_drones/', null),
  ('polimilhagem', 'PoliMilhagem', 'Equipes de competição', 'Veículos elétricos de altíssima eficiência, para ir o mais longe possível com o mínimo de energia.', null, 'https://www.instagram.com/polimilhagem/', null),
  ('poli-nautico', 'Poli Náutico', 'Equipes de competição', 'Embarcações para competições universitárias.', null, 'https://www.instagram.com/polinautico/', null),
  ('turing', 'Turing USP', 'Tecnologia e estudo', 'Inteligência artificial e ciência de dados, com projetos para hospitais, escolas e empresas.', 'https://www.turingusp.com/', 'https://www.instagram.com/turing.usp/', null),
  ('polichain', 'Polichain.xyz', 'Tecnologia e estudo', 'O grupo de estudos de blockchain, com hackathons e projetos internos e com parceiros.', 'https://polichain.xyz/', 'https://www.instagram.com/polichain.xyz/', null),
  ('zima', 'ZIMA', 'Tecnologia e estudo', 'Soluções médico-hospitalares para hospitais públicos.', 'https://zimausp.org/', 'https://www.instagram.com/zima.poliusp/', null),
  ('pet-mecanica', 'PET Mecânica', 'Tecnologia e estudo', 'Ensino, pesquisa e extensão juntos, no programa PET.', null, 'https://www.instagram.com/pet_mecanica/', null),
  ('pet-mecatronica', 'PET Mecatrônica', 'Tecnologia e estudo', 'O grupo PET da Mecatrônica, com projetos, cursos e atividades para a graduação.', 'https://www.petmecatronica.poli.usp.br/', null, null),
  ('poli-cerevisiae', 'Poli Cerevisiae', 'Tecnologia e estudo', 'Estuda o mercado cervejeiro, com foco em inovação e em engenharia na prática.', null, 'https://www.instagram.com/policerevisiae/', null),
  ('poli-junior', 'Poli Júnior', 'Mercado e empreendedorismo', 'A empresa júnior da Poli, gerida pelos alunos.', 'https://polijunior.com.br/', 'https://www.instagram.com/polijuniorusp/', null),
  ('poli-finance', 'Poli Finance', 'Mercado e empreendedorismo', 'A liga de mercado financeiro da Poli, com eventos, treinamentos e competições.', 'https://www.polifinance.com.br/', 'https://www.instagram.com/poli_finance/', null),
  ('poliquant', 'PoliQuant', 'Mercado e empreendedorismo', 'Finanças quantitativas, com matemática, estatística e algoritmos aplicados ao mercado.', 'https://poliquant.com.br/', 'https://www.instagram.com/poli_quant/', null),
  ('gnpoli', 'GNPoli', 'Mercado e empreendedorismo', 'O Grupo de Negócios da Poli, com mercado financeiro, consultoria estratégica e empreendedorismo.', null, 'https://www.instagram.com/gnpoliusp/', 'https://www.youtube.com/channel/UCnHv4_hkC_FGr6ni4CzOgcA'),
  ('consulting-club', 'Poli Consulting Club', 'Mercado e empreendedorismo', 'Treinamentos, casos e preparação para os processos seletivos de consultoria.', 'https://www.policonsultingclub.com.br/', 'https://www.instagram.com/poli_consultingclub/', null),
  ('lepoli', 'LEPoli', 'Mercado e empreendedorismo', 'A Liga de Empreendedorismo da Poli, com eventos, contato com startups e a aceleradora LEPoli Ventures.', 'https://www.poli.usp.br/noticias/grupos-de-extensao/liga-de-empreendedorismo-da-poli-lepoli/', 'https://www.instagram.com/lepoliusp/', null),
  ('poli-social', 'Poli Social', 'Impacto social e educação', 'Consultoria gratuita para ONGs e eventos com impacto social.', 'https://www.grupopolisocial.com/', 'https://www.instagram.com/grupopolisocial/', null),
  ('nep', 'NEP, Núcleo de Engenharia Popular', 'Impacto social e educação', 'Projetos feitos junto de quem vai usá-los, como um chatbot para UBS.', 'https://www.poli.usp.br/noticias/nep-nucleo-de-engenharia-popular/', null, null),
  ('cursinho', 'Cursinho Popular da Poli', 'Impacto social e educação', 'Pré-vestibular sem mensalidade na Poli, organizado pelos alunos através do Grêmio.', 'https://www.poli.usp.br/noticias/noticiasdapoliusp/cursinho-popular-da-poli-usp-ensino-de-qualidade-para-entrar-na-vida-academica/', 'https://www.instagram.com/cursinhopoliusp/', null),
  ('bandeira', 'Bandeira Científica', 'Impacto social e educação', 'Expedições de saúde e engenharia pelo interior do Brasil.', 'https://www.bandeiracientifica.com.br/', 'https://www.instagram.com/bandeiracientifica/', null),
  ('poli-cidada', 'Poli Cidadã', 'Impacto social e educação', 'O programa da Poli que apoia atividades de caráter social.', 'https://www.poli.usp.br/cultura-e-extensao/poli-cidada-home/', null, null),
  ('gtp', 'GTP, Grupo de Teatro da Poli', 'Cultura e internacional', 'Teatro na Poli desde os anos 1940, ligado ao Grêmio. As peças são abertas a toda a cidade, de graça.', null, 'https://www.instagram.com/grupoteatropoli/', null),
  ('acappolli', 'AcappoLLi', 'Cultura e internacional', 'Estudantes da USP cantando a cappella, só com a voz. Fique de olho nas audições.', null, 'https://www.instagram.com/acappolli/', 'https://www.youtube.com/channel/UCO3dtppMfJ82nzD8Cuhs_YA'),
  ('ipoli', 'iPoli', 'Cultura e internacional', 'O Escritório Politécnico Internacional, com intercâmbio, duplo diploma e apoio a quem vem de fora.', 'https://www.ipoli.com.br/', 'https://www.instagram.com/ipoliusp/', null),
  ('poli-negra', 'Poli Negra', 'Coletivos', 'Valorização, representatividade e permanência de estudantes negros na Poli.', null, 'https://www.instagram.com/coletivopolinegra/', null),
  ('polipride', 'PoliPride', 'Coletivos', 'Diversidade e inclusão de pessoas LGBTQIA+ na Poli, com eventos, campanhas e acolhimento.', null, 'https://www.instagram.com/coletivo.polipride/', null),
  ('poligen', 'PoliGen', 'Coletivos', 'O Grupo de Estudos de Gênero da Poli, sobre gênero na engenharia e na universidade.', null, 'https://www.instagram.com/a_poligen/', null),
  ('politecnicas', 'Politécnicas (R)existem', 'Coletivos', 'Pela presença das mulheres na engenharia, com rodas de conversa, mentorias e ações na Poli.', null, 'https://www.instagram.com/politecnicas.r.existem/', null);
