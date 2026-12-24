-- Páginas institucionais trazidas do site antigo (docs/migracao.md, itens 6, 7 e 8):
-- Festas, esportes e cultura; O Grêmio (com projetos, serviços, representação e o jornal);
-- e os textos de Conexão com empresas e Contato, que vai para o fim da primeira tela.
--
-- Os textos foram reescritos a partir do site antigo, que era a proposta da chapa. Fatos que
-- vêm de lá entram com [A CONFERIR: ...]; o que falta, com [A PREENCHER: ...].
--
-- Só conteúdo, nenhuma mudança de estrutura. Pode rodar de novo sem efeito: as páginas novas
-- não sobrescrevem uma linha que já exista, e Conexão com empresas e Contato só mudam se ainda
-- tiverem o texto provisório da criação da tabela (assim não apaga um texto editado no painel).
--
-- NÃO aplicada em produção: public.pages é lida pela main. Entra quando a branch de migração
-- virar a principal.

insert into public.pages (slug, parent_slug, position, title, description, body) values
('gremio', null, 9, 'O Grêmio',
 'O que é o Grêmio Politécnico: história, projetos, serviços, representação discente e o jornal O Politécnico.',
 E'O Grêmio Politécnico representa os alunos da Escola Politécnica da USP. Também mantém serviços no campus e projetos de apoio ao aluno, de cultura e sociais. Cada assunto tem uma página, listada abaixo.\n\n## História\n\nEstudantes da Poli fundaram o Grêmio em 1º de setembro de 1903 [A CONFERIR: data de fundação]. É a segunda entidade estudantil mais antiga do Brasil [A CONFERIR: se é mesmo a segunda].\n\n## Como funciona\n\n[A PREENCHER: como o Grêmio se organiza (diretorias, eleição da gestão) e como um aluno pode participar.]\n\n## Contas, projetos e demandas\n\n- [Transparência](/union/transparency): as receitas e despesas do Grêmio.\n- [Projetos com grupos e empresas](/union/projects): o que o Grêmio faz com os grupos de extensão e com empresas, com prazo e andamento.\n- [Demandas](/guide/demands): mande uma proposta, uma demanda ou uma denúncia ao Grêmio.\n- [Mapa de problemas](/guide/problems): os problemas do campus registrados no mapa.\n\nEndereço da sede e canais: [Contato](/union/contato).'),
('festas-esportes-cultura', null, 8, 'Festas, esportes e cultura',
 'Semana de recepção, festas e viagens, Feira de Extensão, esportes da Atlética e grupos de arte da Poli.',
 E'As datas entram na [Agenda](/agenda) conforme forem anunciadas.\n\n## Eventos\n\n- **Semana de recepção**: a chegada dos ingressantes, no começo do ano. Tem [página própria](/guide/semana-de-recepcao).\n- **Festas e viagens**: ao longo do ano, para aproximar turmas e cursos. [A PREENCHER: próximos eventos, lotes e onde comprar.]\n- **Feira de Extensão**: está em [Grupos de extensão](/guide/extensao).\n\n## Esportes\n\nOs esportes da Poli ficam com a Atlética, a AAAP [A CONFERIR: nome da entidade]. O BichUSP e o InterUSP estão em [Tradições](/guide/tradicoes).\n\n[A PREENCHER: onde ver os jogos da rodada e os resultados, e como entrar numa modalidade.]\n\n## Cultura\n\nA Semana de Arte da Poli (SAPO) e o Grupo de Teatro da Poli (GTP) estão em [Projetos e apoio ao aluno](/union/projetos).\n\n[A PREENCHER: grupos de dança e música da Poli e como participar.]')
on conflict (slug) do nothing;

insert into public.pages (slug, parent_slug, position, title, description, body) values
('projetos', 'gremio', 1, 'Projetos e apoio ao aluno',
 'Aulas de reforço, empréstimo de material, auxílio para idiomas, projetos de cultura e ações em escolas públicas.',
 E'O que o Grêmio faz fora deste site: ajuda para acompanhar o curso, cultura dentro da Poli e trabalho com escolas públicas.\n\n[A CONFERIR: quais destes projetos seguem ativos na gestão atual.]\n\n## Apoio ao aluno\n\n- **Aulas de reforço**: na reta final antes das provas, gravadas e publicadas no YouTube do Grêmio. Mais de 700 alunos por ano [A CONFERIR: número].\n- **Apoio acadêmico**: dúvidas sobre matrícula, requerimentos e calendário, divulgação de bolsas e pedidos de reoferecimento de disciplinas. [A PREENCHER: como pedir ajuda.]\n- **Empréstimo de material**: calculadoras científicas, jalecos e equipamentos de som e foto para eventos e apresentações. [A PREENCHER: como pedir e onde retirar.]\n- **Auxílio para idiomas**: ajuda para pagar o curso no Poliglota Idiomas, um dos [serviços do Grêmio](/union/servicos). Mais de 900 auxílios concedidos [A CONFERIR: número e período]. [A PREENCHER: quem pode pedir e como.]\n\n## Cultura\n\n- **O Politécnico**: o jornal dos alunos, criado em 1944 [A CONFERIR: ano]. Tem [página própria](/union/jornal).\n- **Semana de Arte da Poli (SAPO)**: oficinas de pintura, recitais de piano e apresentações de teatro e dança, desde 1989 [A CONFERIR: ano da primeira edição]. [A PREENCHER: data da próxima edição.]\n- **Grupo de Teatro da Poli (GTP)**: aulas de teatro gratuitas, abertas à universidade e ao público, há mais de 80 anos [A CONFERIR: idade do grupo]. [A PREENCHER: como se inscrever.]\n\n## Ações sociais\n\n- **Poli Vai à Escola**: politécnicos levam a universidade até escolas públicas desde 2023. Mais de mil estudantes alcançados [A CONFERIR: ano de início e número].\n- **Meninas na Poli**: alunas do ensino médio de escolas públicas visitam os laboratórios e conhecem as atividades estudantis e a rotina da Poli. Em 2025, foram 75 alunas [A CONFERIR: número].\n- **Semana da Mulher Politécnica**: [A PREENCHER: o que acontece, quando e para quem.]'),
('servicos', 'gremio', 2, 'Serviços',
 'A copiadora, a lanchonete e a escola de idiomas ligadas ao Grêmio.',
 E'O Grêmio mantém três empreendimentos no prédio do Biênio [A CONFERIR: se os três seguem com o Grêmio e onde ficam].\n\n## Copiadora Politécnica\n\nCópias e impressões, com um plano de cotas mais barato durante toda a graduação [A CONFERIR: se o plano continua]. Também vende itens de conveniência e imprime material de divulgação. Fica junto da Lanchonete Triedro.\n\n[A PREENCHER: horário de funcionamento e preços.]\n\n## Lanchonete Triedro\n\nRefeições a preço acessível para quem não tem tempo de ir ao bandejão. O cardápio dos bandejões está na aba [Cardápio](/menu).\n\n[A PREENCHER: horário de funcionamento e preços.]\n\n## Poliglota Idiomas\n\nEscola de idiomas com cursos de alemão, espanhol, francês, inglês, italiano e português [A CONFERIR: idiomas oferecidos], há mais de 30 anos [A CONFERIR: tempo de funcionamento]. Fica ao lado da Lanchonete Triedro. Alunos da Poli podem pedir auxílio para pagar o curso: veja [Projetos e apoio ao aluno](/union/projetos).\n\nSite: [poliglotaidiomas.com](https://www.poliglotaidiomas.com/) [A CONFERIR: endereço do site]'),
('representacao', 'gremio', 3, 'Representação discente',
 'Como os alunos da Poli têm voz e voto nos colegiados da Escola e como levar uma demanda até eles.',
 E'Alunos da Poli têm representantes, com voz e voto, nos colegiados da Escola que decidem sobre a graduação e a pós-graduação [A CONFERIR: em quais colegiados há representação discente e se o voto de aluno tem o mesmo peso do voto de professor, como dizia o site antigo].\n\n## Onde há representantes\n\n[A PREENCHER: os colegiados com representação discente, quantas vagas de aluno cada um tem e como são preenchidas.]\n\n## Como levar uma demanda\n\nPara levar uma demanda ao Grêmio, use o [formulário de demandas](/guide/demands).\n\n[A PREENCHER: canal para falar direto com a representação discente.]'),
('jornal', 'gremio', 4, 'Jornal O Politécnico',
 'O jornal escrito pelos alunos da Poli: a história e as edições antigas.',
 E'O Politécnico é o jornal dos alunos da Poli, criado em 1944 [A CONFERIR: ano de fundação]. Por décadas, circulou em papel pelos corredores da Escola.\n\n[A CONFERIR: situação atual do jornal. O site antigo anunciava um relançamento em fevereiro de 2027, no site e em papel, feito pela diretoria de comunicação do Grêmio.]\n\n## Edições antigas\n\nAs edições de 2009 a 2018 estão no arquivo do [politecnicos.com.br](https://www.politecnicos.com.br/jornais/o-politecnico/) [A CONFERIR: período do arquivo].\n\n## Como escrever\n\n[A PREENCHER: se a redação está aberta, como participar e por qual canal.]')
on conflict (slug) do nothing;

update public.pages
set body = E'O Grêmio busca parcerias com empresas para apoiar projetos dos alunos. [A CONFERIR: se já há parcerias em andamento. Em dezembro de 2026, o site antigo dizia que ainda não havia nenhuma.]\n\n## O que uma parceria pode apoiar\n\n[A CONFERIR: lista do site antigo, a confirmar com a diretoria.]\n\n- Ações sociais, como o Poli Vai à Escola e o Meninas na Poli\n- A semana de recepção dos ingressantes\n- A Feira de Extensão e os grupos de extensão\n- As palestras da [Minerva](/guide/minerva)\n- Auxílio para alunos estudarem idiomas\n\nCada projeto está descrito em [Projetos e apoio ao aluno](/union/projetos).\n\n## O que já foi feito\n\nCada projeto com uma empresa aparece em [Projetos com grupos e empresas](/union/projects), com prazo, objetivo e andamento.\n\n[A PREENCHER: parcerias anteriores.]\n\n## Como entrar em contato\n\n[A PREENCHER: canal de contato para empresas.]'
where slug = 'parcerias'
  and body = E'## O que já foi feito\n\n[A PREENCHER: parcerias anteriores.]\n\n## Como entrar em contato\n\n[A PREENCHER: canal de contato para empresas.]';

update public.pages
set body = E'Por enquanto, o caminho é pessoalmente, na sede do Grêmio.\n\n## Sede\n\nAv. Prof. Almeida Prado, 128, Travessa 2, Cidade Universitária, São Paulo, SP [A CONFERIR: endereço da sede].\n\n[A PREENCHER: horário de atendimento na sede.]\n\n## Canais\n\n- **E-mail**: [A PREENCHER: e-mail oficial do Grêmio, para alunos e para empresas]\n- **Redes sociais**: [A PREENCHER: perfis oficiais]\n- **Site atual do Grêmio**: [gremiopolitecnico.com.br](https://www.gremiopolitecnico.com.br/) [A CONFERIR: se continua no ar]\n\n## Dados da entidade\n\nGrêmio Politécnico da USP, CNPJ 62.841.382/0001-33 [A CONFERIR: CNPJ].'
where slug = 'contato'
  and body = E'[A PREENCHER: e-mail, redes sociais e onde fica a sede do Grêmio.]';

-- Contato vai para o fim da primeira tela do guia, depois de O Grêmio, se ainda estiver na posição
-- da criação da tabela.
update public.pages set position = 10 where slug = 'contato' and position = 7;
