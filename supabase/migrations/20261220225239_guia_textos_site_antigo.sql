-- Textos do Guia trazidos do site antigo (branch tabela-e-notificacao-para-sbb), reescritos
-- como rascunho. Fatos que vêm de lá estão marcados com [A CONFERIR: ...]; o que falta de todo,
-- com [A PREENCHER: ...]. Ver docs/migracao.md.
--
-- NÃO APLICADA EM PRODUÇÃO: a main lê public.pages, e estes textos só valem quando a branch
-- feat/migracao-site-antigo virar a principal. Até lá, produção segue com os textos de
-- 20261218220514_create_pages.sql.
--
-- Atualiza as páginas do guia do ingressante, cursos, tradições, extensão e Minerva, e cria as
-- páginas novas (matrícula, bolsas e uma por tradição). As posições das páginas da primeira tela
-- não mudam. Uma página que já existe só é reescrita se o texto dela ainda for o de
-- 20261218220514_create_pages.sql (conferido pelo md5): uma edição feita no painel não se perde.
-- Pode rodar mais de uma vez.

insert into public.pages (slug, parent_slug, position, title, description, body) values

-- Primeira tela do guia ------------------------------------------------------------------------

('ingressante', null, 1, 'Guia do ingressante',
 'O que todo bixo precisa saber para começar na Poli: matrícula, documentos, bolsas, bandejões, salas e semana de recepção.',
 $md$Acabou de entrar na Poli? Comece por aqui. As páginas abaixo estão mais ou menos na ordem em que você vai precisar delas. Para um passo a passo pelas ferramentas do site (Cardápio, Circulares, Agenda, Fujas), veja o [Manual do bixo](/guide/first-steps).

Nas primeiras semanas, você vai receber muito papel, ser chamado por todos os grupos de extensão e se sentir perdido. É normal: ninguém lê tudo, e você aprende conforme precisa. Ficou com dúvida? Pergunte ao Grêmio pessoalmente ou pelos canais em [Contato](/guide/contato).$md$),

('cursos', null, 2, 'Cursos e CAs',
 'Os centros acadêmicos da Poli, os cursos de cada um e onde fica o prédio de cada curso.',
 $md$Nos primeiros anos, todo mundo tem aula no Biênio (Av. Prof. Almeida Prado, travessa do Biênio, 128). Depois, cada curso vai para o prédio do seu departamento. Cada curso tem um centro acadêmico, o CA, e o espaço do CA é o centrinho.

[A CONFERIR: tudo nesta página vem do site antigo: CAs, cursos, descrições, Instagram e endereços, tirados da página da Poli para os ingressantes de 2026 e do Guia de Contatos da Poli, versão 2025.v8]

## Civil: CEC

Centro Acadêmico de Engenharia Civil. Reúne os estudantes da grande área da Engenharia Civil.

- **Prédio**: Civil e Ambiental, na Av. Prof. Almeida Prado, travessa do Biênio, 83, uns 200 m ao norte do Biênio.
- **Instagram**: [@cecpoliusp](https://www.instagram.com/cecpoliusp/)

## Ambiental: CAEA

Centro Acadêmico de Engenharia Ambiental. Fundado em 2016, organiza o "Tô na Poli, e agora?" e a Semana de Engenharia Ambiental.

- **Prédio**: o mesmo da Civil.
- **Instagram**: [@caeapoliusp](https://www.instagram.com/caeapoliusp/)

## Elétrica e Computação: CEE

Centro Acadêmico de Engenharia Elétrica e de Computação. Tem mais de 65 anos de história. O centrinho tem salas de estudo individuais e coletivas.

- **Prédio**: Engenharia Elétrica, na Av. Prof. Luciano Gualberto, travessa do Politécnico, 158, uns 330 m a leste do Biênio.
- **Instagram**: [@ceepoliusp](https://www.instagram.com/ceepoliusp/)

## Mecânica e Mecatrônica: CAM

Centro Acadêmico de Mecânica e Mecatrônica. O centrinho fica no prédio da Engenharia Mecânica, Mecatrônica e Naval, com sofá, videogame, televisão e sinuca.

- **Prédio**: Engenharia Mecânica, na Av. Prof. Mello Moraes, 2231, uns 450 m do Biênio.
- **Instagram**: [@campoliusp](https://www.instagram.com/campoliusp/)

## Naval: CEN

Centro Acadêmico de Engenharia Naval. Recebe os estudantes da Naval com eventos de integração.

- **Prédio**: o mesmo da Mecânica.
- **Instagram**: [@cenpoliusp](https://www.instagram.com/cenpoliusp/)

## Produção: CAEP

Centro Acadêmico de Engenharia de Produção. Organiza a SEGEP, a Semana Acadêmica de Engenharia de Produção, e o CAEPré-cálculo.

- **Prédio**: Engenharia de Produção, colado ao Biênio, na Av. Prof. Almeida Prado, travessa do Politécnico, 128.
- **Instagram**: [@caepusp](https://www.instagram.com/caepusp/)

## Química: AEQ

Associação da Engenharia Química. É o lugar dos estudantes da Química para conviver e descansar. O centrinho fica no prédio da Engenharia Química, ao lado do bandejão das Químicas.

- **Prédio**: Av. Prof. Lineu Prestes, 580, Conjunto das Químicas, Bloco 18. É o único longe dos outros: quase 1 km a sudeste do Biênio.
- **Instagram**: [@aeqpoliusp](https://www.instagram.com/aeqpoliusp/)

## Materiais, Metalúrgica, Nuclear, Minas e Petróleo: CMR

Centro Moraes Rêgo. Reúne os estudantes de Engenharia de Materiais, Metalúrgica, Nuclear, de Minas e de Petróleo.

- **Prédios**: Minas e Petróleo na Av. Prof. Mello Moraes, 2373; Metalúrgica, Materiais e Nuclear no nº 2463. A Nuclear tem parte das aulas no IPEN.
- **Instagram**: [@cmr.poli](https://www.instagram.com/cmr.poli/)

## A página de cada curso

Cada curso tem uma página, listada abaixo, com as matérias do primeiro semestre e o prédio. Os CAs vão completá-las com dicas de quem já passou por elas. O mapa com o prédio de cada curso e os minutos a pé desde o Biênio está em [Onde fica cada engenharia](/guide/buildings).$md$),

('tradicoes', null, 3, 'Tradições',
 'As tradições da Poli e do Grêmio, e a história por trás de cada uma.',
 $md$BichUSP, InterUSP e IntegraPoli são tradições de décadas. Algumas perderam força nos últimos anos, com turmas que se conheceram por uma tela, e muita gente só conhece pelas fotos e pelas histórias dos veteranos. Cada página abaixo conta como a tradição era e como participar.

Tem foto de alguma delas, ou da sua Recepção? Mande para o Grêmio pelo [Contato](/guide/contato).

Os textos das tradições partem dos do [Politécnicos](https://www.politecnicos.com.br), site que conta a vida na Poli desde 2016, e são usados com autorização dos donos. [A CONFERIR: a autorização do Politécnicos foi dada ao site antigo; confirmar que vale para este site]$md$),

('extensao', null, 4, 'Grupos de extensão',
 'Os grupos de extensão e coletivos da Poli: o que cada um faz, onde encontrá-los e a Feira de Extensão.',
 $md$Grupo de extensão é onde se aprende o que não está na grade: equipes que constroem carros e foguetes, ligas de mercado, projetos sociais, teatro e coletivos. Cada um tem o seu jeito de entrar. Os links levam ao site ou ao Instagram de cada grupo.

[A CONFERIR: lista de grupos, descrições e links, do site antigo, que os conferiu em outubro de 2026 na lista de grupos credenciados da Poli, nos sites dos grupos e no Jornal da USP]

## Feira de Extensão

Duas vezes por ano, o Grêmio reúne os grupos de extensão e os coletivos da Poli num só lugar. É o jeito mais rápido de conversar com vários deles. A Feira de 2026 teve mais de 50 grupos e 400 alunos.

[A CONFERIR: frequência da Feira e números de 2026]

[A PREENCHER: data da próxima Feira.]

## Equipes de competição

Carros, aviões, foguetes, satélites, robôs, drones e barcos, projetados e construídos pelos alunos.

- **Equipe Poli de Baja**: projeta, constrói e testa carros off-road para a competição Baja SAE. [Site](https://www.equipepoli.com.br/) · [Instagram](https://www.instagram.com/polibaja/)
- **Equipe Poli Racing**: carros do tipo fórmula para a Fórmula SAE, do projeto à pista. [Instagram](https://www.instagram.com/equipepoliracing/)
- **Keep Flying**: a equipe de aerodesign da Poli, com aviões radiocontrolados para a SAE AeroDesign. [Instagram](https://www.instagram.com/keepflyingpoliusp/)
- **Projeto Jupiter**: foguetes projetados, construídos e lançados pelos alunos. [Site](https://www.projetojupiter.com/) · [Instagram](https://www.instagram.com/projetojupiter/)
- **PoliSat**: CubeSats e outras soluções espaciais, da concepção da missão à eletrônica embarcada. [Instagram](https://www.instagram.com/polisat.usp/)
- **ThundeRatz**: robótica de competição, com robôs que enfrentam outros robôs em torneios no Brasil e fora dele. [Site](https://thunderatz.org/) · [Instagram](https://www.instagram.com/thunderatz/)
- **Skyrats**: drones autônomos para competições nacionais e internacionais, com alunos de vários institutos da USP. [Site](https://skyrats.com.br/) · [Instagram](https://www.instagram.com/skyrats_drones/)
- **PoliMilhagem**: veículos elétricos de altíssima eficiência, para ir o mais longe possível com o mínimo de energia. [Instagram](https://www.instagram.com/polimilhagem/)
- **Poli Náutico**: embarcações para competições universitárias. [Instagram](https://www.instagram.com/polinautico/)

## Tecnologia e estudo

Inteligência artificial, blockchain, saúde e os grupos PET.

- **Turing USP**: inteligência artificial e ciência de dados, com projetos para hospitais, escolas e empresas. [Site](https://www.turingusp.com/) · [Instagram](https://www.instagram.com/turing.usp/)
- **Polichain.xyz**: o grupo de estudos de blockchain, com hackathons e projetos internos e com parceiros. [Site](https://polichain.xyz/) · [Instagram](https://www.instagram.com/polichain.xyz/)
- **ZIMA**: soluções médico-hospitalares para hospitais públicos. [Site](https://zimausp.org/) · [Instagram](https://www.instagram.com/zima.poliusp/)
- **PET Mecânica**: ensino, pesquisa e extensão juntos, no programa PET. [Instagram](https://www.instagram.com/pet_mecanica/)
- **PET Mecatrônica**: o grupo PET da Mecatrônica, com projetos, cursos e atividades para a graduação. [Site](https://www.petmecatronica.poli.usp.br/)
- **Poli Cerevisiae**: estuda o mercado cervejeiro, com foco em inovação e em engenharia na prática. [Instagram](https://www.instagram.com/policerevisiae/)

## Mercado e empreendedorismo

Empresa júnior, ligas de finanças, negócios, consultoria e startups.

- **Poli Júnior**: a empresa júnior da Poli, gerida pelos alunos. [Site](https://polijunior.com.br/) · [Instagram](https://www.instagram.com/polijuniorusp/)
- **Poli Finance**: a liga de mercado financeiro da Poli, com eventos, treinamentos e competições. [Site](https://www.polifinance.com.br/) · [Instagram](https://www.instagram.com/poli_finance/)
- **PoliQuant**: finanças quantitativas, com matemática, estatística e algoritmos aplicados ao mercado. [Site](https://poliquant.com.br/) · [Instagram](https://www.instagram.com/poli_quant/)
- **GNPoli**: o Grupo de Negócios da Poli, com mercado financeiro, consultoria estratégica e empreendedorismo. [Instagram](https://www.instagram.com/gnpoliusp/)
- **Poli Consulting Club**: treinamentos, casos e preparação para os processos seletivos de consultoria. [Site](https://www.policonsultingclub.com.br/) · [Instagram](https://www.instagram.com/poli_consultingclub/)
- **LEPoli**: a Liga de Empreendedorismo da Poli, com eventos, contato com startups e a aceleradora LEPoli Ventures. [Site](https://www.poli.usp.br/noticias/grupos-de-extensao/liga-de-empreendedorismo-da-poli-lepoli/) · [Instagram](https://www.instagram.com/lepoliusp/)

## Impacto social e educação

Engenharia para quem precisa, cursinho e expedições pelo Brasil.

- **Poli Social**: consultoria gratuita para ONGs e eventos com impacto social. [Site](https://www.grupopolisocial.com/) · [Instagram](https://www.instagram.com/grupopolisocial/)
- **NEP, Núcleo de Engenharia Popular**: projetos feitos junto de quem vai usá-los, como um chatbot para UBS. [Site](https://www.poli.usp.br/noticias/nep-nucleo-de-engenharia-popular/)
- **Cursinho Popular da Poli**: pré-vestibular sem mensalidade na Poli, organizado pelos alunos através do Grêmio. [Site](https://www.poli.usp.br/noticias/noticiasdapoliusp/cursinho-popular-da-poli-usp-ensino-de-qualidade-para-entrar-na-vida-academica/) · [Instagram](https://www.instagram.com/cursinhopoliusp/)
- **Bandeira Científica**: expedições de saúde e engenharia pelo interior do Brasil. [Site](https://www.bandeiracientifica.com.br/) · [Instagram](https://www.instagram.com/bandeiracientifica/)
- **Poli Cidadã**: o programa da Poli que apoia atividades de caráter social. [Site](https://www.poli.usp.br/cultura-e-extensao/poli-cidada-home/)

## Cultura e internacional

Teatro, canto a cappella e intercâmbio.

- **GTP, Grupo de Teatro da Poli**: teatro na Poli desde os anos 1940, ligado ao Grêmio. As peças são abertas a toda a cidade, de graça. [Instagram](https://www.instagram.com/grupoteatropoli/)
- **AcappoLLi**: estudantes da USP cantando a cappella, só com a voz. Fique de olho nas audições. [Instagram](https://www.instagram.com/acappolli/)
- **iPoli**: o Escritório Politécnico Internacional, com intercâmbio, duplo diploma e apoio a quem vem de fora. [Site](https://www.ipoli.com.br/) · [Instagram](https://www.instagram.com/ipoliusp/)

## Coletivos

Acolhimento e representatividade.

- **Poli Negra**: valorização, representatividade e permanência de estudantes negros na Poli. [Instagram](https://www.instagram.com/coletivopolinegra/)
- **PoliPride**: diversidade e inclusão de pessoas LGBTQIA+ na Poli, com eventos, campanhas e acolhimento. [Instagram](https://www.instagram.com/coletivo.polipride/)
- **PoliGen**: o Grupo de Estudos de Gênero da Poli, sobre gênero na engenharia e na universidade. [Instagram](https://www.instagram.com/a_poligen/)
- **Politécnicas (R)existem**: pela presença das mulheres na engenharia, com rodas de conversa, mentorias e ações na Poli. [Instagram](https://www.instagram.com/politecnicas.r.existem/)

## Seu grupo não está aqui?

Fale com o Grêmio pelo [Contato](/guide/contato) para incluir o seu grupo ou corrigir uma informação.$md$),

('minerva', null, 5, 'Minerva',
 'As grandes palestras do ano organizadas pelo Grêmio Politécnico: as Aulas Magnas e as palestras com os grupos de extensão.',
 $md$A Minerva é a proposta de reunir as grandes palestras do Grêmio: as Aulas Magnas e as palestras feitas com os grupos de extensão.

[A CONFERIR: tudo nesta página é a proposta do site antigo; confirmar com a gestão do Grêmio o que vai acontecer]

## Aulas Magnas

A proposta é fazer três Aulas Magnas por semestre, no início, no meio e no fim, num auditório grande da Poli, como o do prédio da Administração, com convidados da engenharia, do mercado e da política. O calendário de referência:

- **1º semestre**: março, maio e junho.
- **2º semestre**: agosto, outubro e dezembro.

[A PREENCHER: data, local e convidado de cada Aula Magna.]

Dois projetos vão montar as Aulas Magnas, cada um com um tipo de convidado:

- **Politique**: figuras da política, como ministros, deputados, secretários e o governador do estado.
- **Poliverso**: pessoas dos caminhos que um politécnico pode seguir, como o mercado financeiro, startups, empreiteiras e empresas.

## Palestras com os grupos de extensão

O Grêmio e os [grupos de extensão](/guide/extensao) vão organizar palestras juntos, com os anúncios nesta página.

[A PREENCHER: próximas palestras e como se inscrever.]

## Poli Alumni e Amigos da Poli

A ideia é que a Minerva também aproxime os alunos do Poli Alumni, a antiga Associação dos Engenheiros Politécnicos, e do Amigos da Poli, que mantém um fundo patrimonial para a Escola.$md$),

-- Guia do ingressante ---------------------------------------------------------------------------

('matricula', 'ingressante', 0, 'Matrícula e grade horária',
 'As etapas da matrícula de ingressante, a Senha Única e como ver no JupiterWeb a grade e o que falta cursar.',
 $md$Quase tudo da vida acadêmica passa pelo [JupiterWeb](https://uspdigital.usp.br/jupiterweb/), o sistema de graduação da USP. Os nomes dos menus mudam de um ano para outro: se não achar, procure algo parecido.

## As etapas da matrícula

- **Pré-matrícula virtual.** Depois da aprovação, entre na [matrícula de ingressante do JupiterWeb](https://uspdigital.usp.br/jupiterweb/graduacaoMatriculaIngressante), preencha os formulários e envie digitalizados os documentos pedidos, dentro do prazo do seu edital (Fuvest, Enem-Sisu ou Provão Paulista).
- **Efetivação.** A USP confere os documentos e confirma a matrícula. Se faltar algo, o aviso chega por e-mail e pelo JupiterWeb.
- **Senha Única e e-mail USP.** Com a matrícula feita, você cria a Senha Única e ganha um e-mail @usp.br.
- **Disciplinas do primeiro semestre.** Já vêm na sua grade: a Poli matricula você nas obrigatórias.

[A CONFERIR: etapas e nomes dos menus, do site antigo; revisar antes de cada Semana de Recepção]

## Senha Única e sistemas

A Senha Única abre os sistemas da USP:

- **JupiterWeb**: matrícula, grade horária e pedidos de cartão.
- **e-Disciplinas**: o Moodle da USP, com materiais, listas e notas de muitas disciplinas.
- **e-Card USP**: o app da carteirinha digital.
- **Wi-Fi**: a rede é a eduroam, com o e-mail USP e a Senha Única. Ela funciona também em outras universidades pelo mundo.

## Grade horária e o que falta cursar

- No JupiterWeb, a **grade horária** mostra as disciplinas do semestre, com turma e horário.
- A **evolução no curso** (ou o resumo escolar) compara o que você já cursou com a grade curricular do seu curso, semestre a semestre.
- No primeiro ano, a Poli matricula você nas obrigatórias. No segundo semestre, já dá para acrescentar optativas. Do terceiro semestre em diante, você escolhe as turmas nas rodadas de matrícula do JupiterWeb (as interações) e pode ajustar no período de retificação.
- Antes de cada rodada, confira as obrigatórias pendentes e os requisitos de cada uma, para não travar o semestre seguinte.

[A CONFERIR: regras de matrícula por semestre, do site antigo]

## Prazos

Retificação de matrícula, trancamento e requerimentos têm datas fixas no calendário da graduação. Perdeu o prazo, perdeu a vez: anote tudo.

Para achar a sala de cada aula, veja [Como achar sua sala](/guide/salas). Quem cuida da sua vida acadêmica é o Serviço de Graduação da Poli. Se não souber a quem perguntar, fale com o Grêmio pelo [Contato](/guide/contato).$md$),

('semana-de-recepcao', 'ingressante', 1, 'Semana de recepção',
 'A programação da semana de recepção dos ingressantes da Poli e como participar.',
 $md$É a semana em que a Poli recebe os ingressantes: integração com a turma, apresentação do campus, dos grupos de extensão, da Atlética e do Grêmio. Acontece no começo do ano letivo. Em 2027, as aulas do 1º semestre começam em 1º de março (Calendário Escolar 2027 da USP).

## Programação e inscrição

[A PREENCHER: datas e atividades de 2027, inscrição, se houver, e o que levar.]

## Como aproveitar

- Passe na mesa da Atlética para conhecer as modalidades e a Rateria, a bateria da Poli. É o caminho para o [BichUSP](/guide/bichusp) e o [InterUSP](/guide/interusp).
- Vá ao centro acadêmico do seu curso. No [IntegraPoli](/guide/integrapoli), o seu centrinho vai precisar de você.
- Converse com os [grupos de extensão](/guide/extensao) que chamarem a sua atenção. Não precisa decidir nada na primeira semana.

[A CONFERIR: quem monta mesa na Recepção de 2027]$md$),

('documentos', 'ingressante', 2, 'BUSP, Bilhete Único e carteirinha',
 'Como pedir o BUSP, o Bilhete Único de estudante e a carteirinha da USP.',
 $md$Os três se pedem pelo [JupiterWeb](https://uspdigital.usp.br/jupiterweb/), com a Senha Única. Peça logo no começo: a carteirinha demora. Os nomes dos menus mudam de um ano para outro: se não achar, procure algo parecido.

## Carteirinha da USP

- No JupiterWeb, abra **Cartões USP**, no menu da esquerda.
- Carregue uma foto recente: só o rosto, de frente, sem boné, óculos escuros ou máscara. De preferência 3×4, com fundo claro.
- Ainda em **Cartões USP**, clique em **Nova solicitação**, escolha o motivo **Novo Cartão** e salve. O pedido vai para o Serviço de Graduação da Poli aprovar. Sem a foto, ele fica incompleto.
- O JupiterWeb avisa por e-mail quando o cartão chega à Poli para você retirar. Leva cerca de um mês.
- Depois de retirar, **ative o cartão no JupiterWeb**. Sem isso, não dá para pôr créditos do bandejão nem usar o CEPEUSP.

Enquanto o cartão não chega, use o app **e-Card USP**, a carteirinha digital. Ele comprova que você é aluno, mas pode não valer para meia-entrada em shows e jogos.

[A CONFERIR: passos, nomes dos menus e prazo de cerca de um mês, do site antigo]

## Bilhete Único de estudante

- No JupiterWeb, vá em **Acompanhamentos > Bilhete Único SPTrans > Solicitar**. Não precisa de documento: é assim que a USP manda os seus dados para a SPTrans.
- Depois que a USP enviar os dados, peça o benefício no [site da SPTrans](https://sptrans.dne.com.br/).
- Se ainda não tem Bilhete Único, peça a primeira via ali mesmo. Ela chega pelo correio e é paga.

Quem é de baixa renda pode ter direito ao Passe Livre Estudantil, com passagens gratuitas; as regras mudam a cada ano. Ônibus intermunicipais (ARTESP, cartão TOP) também têm desconto, pedido no site deles. Dúvidas sobre transporte: [prip.usp.br/transporte](https://prip.usp.br/transporte/).

[A CONFERIR: caminho no JupiterWeb, site da SPTrans e regras de desconto, do site antigo]

## BUSP

O BUSP libera de graça os ônibus circulares que ligam a Cidade Universitária ao metrô Butantã.

- No JupiterWeb, abra **Cartões USP** e escolha **Solicitação Bilhete USP**.
- Siga as instruções do sistema. Peça só se for usar: a segunda via dá mais trabalho.

[A CONFERIR: caminho no JupiterWeb, do site antigo]$md$),

('bandejoes', 'ingressante', 3, 'Bandejões',
 'Onde ficam os bandejões da Cidade Universitária, horários, preço, caminho a pé e como ver o cardápio do dia.',
 $md$O cardápio do dia de cada bandejão está na aba [Cardápio](/menu).

São quatro restaurantes universitários na Cidade Universitária. Todos servem a mesma bandeja: arroz, feijão, prato principal, opção vegetariana, salada e sobremesa.

## Onde ficam

- **Central**: perto da Reitoria, no centro do campus. O Caixa Central, onde se compram créditos, fica ao lado. [Como chegar do Biênio](https://www.google.com/maps/dir/?api=1&origin=-23.55669,-46.73268&destination=-23.55992,-46.72115&travelmode=walking)
- **Física**: ao lado do Instituto de Física, na Rua do Matão. [Como chegar do Biênio](https://www.google.com/maps/dir/?api=1&origin=-23.55669,-46.73268&destination=-23.56074,-46.7356&travelmode=walking)
- **Químicas**: no Conjunto das Químicas, na Av. Prof. Lineu Prestes, vizinho da Engenharia Química. [Como chegar do Biênio](https://www.google.com/maps/dir/?api=1&origin=-23.55669,-46.73268&destination=-23.56348,-46.7256&travelmode=walking)
- **Prefeitura**: perto da Prefeitura do Campus, no lado oeste da Cidade Universitária. [Como chegar do Biênio](https://www.google.com/maps/dir/?api=1&origin=-23.55669,-46.73268&destination=-23.55905,-46.73953&travelmode=walking)

[A CONFERIR: locais e coordenadas, do site antigo]

## Qual fica mais perto

Tempo a pé, a 4,5 km/h, pelos caminhos internos do campus:

- **Do Biênio**: Física (9 min), Prefeitura (12 min), Químicas (19 min), Central (24 min).
- **Do prédio da Administração**: Física (15 min), Químicas (17 min), Prefeitura (17 min).
- **Da Mecânica, Naval, Minas e Metalúrgica**, na Av. Prof. Mello Moraes: Central (17 min).
- **Da Engenharia Química**: Químicas (2 min), Central (13 min).

[A CONFERIR: estimativas calculadas com o mapa do site antigo, feito sobre o Plano Diretor do campus; atalhos por dentro de prédios podem encurtar]

## Horários

Em dias letivos:

- **Central**: café da manhã das 7h às 8h30, almoço das 11h às 14h e jantar das 17h30 às 19h45, de segunda a sexta. Aos sábados, café da manhã das 7h30 às 8h30 e almoço das 11h às 13h50.
- **Física** e **Químicas**: almoço das 11h às 14h e jantar das 17h30 às 19h45, de segunda a sexta.
- **Prefeitura**: só almoço, das 11h às 14h, de segunda a sexta.

Aos domingos, nenhum abre. Em feriados e férias o funcionamento muda; os avisos saem no [site da PRIP](https://prip.usp.br/restaurantes/). Fonte dos horários: [Instituto de Física da USP](https://portal.if.usp.br/salunos/pt-br/bandej%C3%A3o).

[A CONFERIR: horários, conferidos pelo site antigo em outubro de 2026]

## Como pagar

O bandejão funciona com créditos pré-pagos, ligados ao seu número USP. Compre antes de entrar na fila.

- **Preço**: R$ 2 por refeição para alunos de graduação e pós. R$ 15 para docentes, servidores, pós-docs e visitantes autorizados.
- **No app**: compre créditos no app Cardápio+, com PIX ou transferência.
- **No caixa**: no Caixa Central, ao lado do Restaurante Central, das 7h às 19h30, de segunda a sexta.

Na entrada, use o Cartão USP (ou o e-Card, conforme o restaurante). O cartão precisa estar ativado: veja [BUSP, Bilhete Único e carteirinha](/guide/documentos).

[A CONFERIR: preços, horário do caixa e formas de pagamento, do site antigo, que citava o Instituto de Física e o Jornal da USP de maio de 2026]$md$),

('salas', 'ingressante', 4, 'Como achar sua sala',
 'Como descobrir em que sala vai ser cada aula, com a grade do JupiterWeb e o USPolis.',
 $md$A sala de cada aula está no [USPolis](https://www.uspolis.com.br/public/allocations), o sistema de alocação de salas da Poli. Para achar a sua turma lá, comece pela sua grade.

## Passo a passo

- No [JupiterWeb](https://uspdigital.usp.br/jupiterweb/), abra a sua grade horária e anote de cada disciplina o **código**, a **turma**, o **horário** e o **professor**.
- No USPolis, procure a disciplina e ache a sua turma. Confira pelo horário e pelo professor.
- Anote o prédio e a sala de cada aula.

No primeiro ano, a grade já vem pronta: a Poli matricula você nas turmas das obrigatórias.

[A CONFERIR: passos e endereço do USPolis, do site antigo]

## Se a sala não bater

O USPolis depende de alguém registrar cada aula, prova e evento, e pode ter erros. Na dúvida, confirme com a turma ou com o professor na primeira aula.

Onde fica o prédio de cada curso: [Cursos e CAs](/guide/cursos).$md$),

('bolsas', 'ingressante', 5, 'Bolsas e auxílios',
 'Como se inscrever no PAPFE, o programa de permanência estudantil da USP, e nas bolsas do PUB.',
 $md$## PAPFE

O principal programa de permanência da USP é o PAPFE: auxílio para alimentação, moradia, transporte e livros, conforme a sua situação socioeconômica.

- A inscrição é pelo [JupiterWeb](https://uspdigital.usp.br/jupiterweb/), em **Programa de Bolsas > PAPFE > Inscrição em bolsas e apoios**.
- Preencha o formulário socioeconômico e anexe os documentos pedidos. A lista completa está em [prip.usp.br/papfe](https://prip.usp.br/papfe/).

## PUB

O PUB dá bolsas para projetos de pesquisa, cultura e extensão. Para se candidatar, é preciso ter feito antes a inscrição no PAPFE. Os editais abrem no começo do ano.

[A CONFERIR: auxílios do PAPFE, caminho no JupiterWeb e regras do PUB, do site antigo]

Não sabe se tem direito? Escreva para o Grêmio pelo [Contato](/guide/contato), contando a sua situação, e ele ajuda a achar o caminho.$md$),

-- Tradições -------------------------------------------------------------------------------------

('bichusp', 'tradicoes', 1, 'BichUSP',
 'O campeonato esportivo só de calouros da USP: quem organiza, onde acontece e como entrar num time da Poli.',
 $md$O BichUSP é o campeonato só de calouros da USP. É a primeira vez que você entra em quadra, na pista ou na piscina com o nome da Poli nas costas, e muitas vezes é ali que a turma de bixo vira turma de verdade.

- **Quem joga**: só calouros.
- **Quem organiza**: a LAAUSP, a liga das atléticas da USP.
- **Onde**: no CEPEUSP, nos fins de semana.
- **Quem representa a Poli**: a Atlética, a AAAP.

[A CONFERIR: organização, local e modalidades, do site antigo]

## Como era

Teve ano em que a arquibancada do CEPEUSP enchia de veterano só para ver bixo jogar. Gente que nunca tinha pegado numa bola de handebol aprendia a regra no sábado e jogava no domingo.

Havia modalidade para quem era atleta e para quem só queria participar: atletismo, xadrez, jiu-jitsu, tênis, natação, judô, tênis de mesa, basquete, handebol, futebol, futsal, softbol, rúgbi e vôlei.

## Como participar

- Na [Semana de Recepção](/guide/semana-de-recepcao), procure a mesa da Atlética e escolha uma modalidade (ou três).
- Vá aos treinos: é lá que você conhece gente de todos os cursos.
- Nos fins de semana do BichUSP, leve a turma para torcer.

[A PREENCHER: datas do próximo BichUSP.]$md$),

('interusp', 'tradicoes', 2, 'InterUSP',
 'O encontro esportivo das atléticas da USP num feriado prolongado no interior, e como ir com a Poli.',
 $md$O InterUSP é o encontro esportivo das atléticas da USP. Num feriado prolongado, as faculdades levam atletas, bateria e torcida para uma cidade do interior e disputam modalidade por modalidade.

- **Quando**: num feriado prolongado do ano.
- **Quem vai pela Poli**: atletas, a Rateria (a bateria da Poli) e a torcida.
- **O que levar**: voz e a camisa da Poli.

[A CONFERIR: formato do InterUSP, do site antigo]

## Como ir

Vale para quem joga, para quem toca e para quem só vai torcer.

- Na [Semana de Recepção](/guide/semana-de-recepcao), passe na mesa da Atlética para conhecer as modalidades e a Rateria.
- Fique de olho nos avisos da Atlética sobre ônibus, alojamento e pacote.
- Não sabe os gritos? Até o InterUSP, você vai saber todos.

[A PREENCHER: data, cidade e como comprar o pacote do próximo InterUSP.]

## Vídeo

[Ver no YouTube a Rateria puxando o Guerreiro no InterUSP de 2008](https://www.youtube.com/watch?v=hbn74w5dvVg), vídeo que aparece no Politécnicos.$md$),

('integrapoli', 'tradicoes', 3, 'IntegraPoli',
 'A disputa entre os centros acadêmicos da Poli: a lista de tarefas, as provas e a caça ao tesouro.',
 $md$O IntegraPoli é a disputa entre os centros acadêmicos da Poli, organizada por uma comissão de alunos voluntários. São semanas de tarefas, provas e uma caça ao tesouro pela USP inteira. O prêmio é a honra.

- **Quem disputa**: os centros acadêmicos da Poli.
- **Quem organiza**: a Comissão Organizadora, formada por alunos.
- **Quando**: no começo do ano letivo.

[A CONFERIR: organização e formato do IntegraPoli, do site antigo]

## As três partes

- **A lista.** Sai uma lista de tarefas e, por duas semanas, cada centrinho tenta cumprir o máximo de itens para somar pontos.
- **As provas.** Na semana do Integra, os CAs se enfrentam em cabo de guerra, gincanas, prova do bandejão e provas-surpresa. Muitas só bixo pode fazer.
- **O Caça.** Uma caça ao tesouro com pistas espalhadas pela USP. Gente dormindo no centrinho, decifrando pista de madrugada e correndo de um prédio para outro.

O Integra foi uma das tradições que mais perderam força nos últimos anos.

Para ter uma ideia, [veja no YouTube "Monóxido de Dihidrogênio"](https://www.youtube.com/watch?v=HVxW8hg-vk8), o vídeo do CEE no IntegraPoli de 2017, do canal do CEE.

## Como participar

Tem prova que só calouro pode fazer, e o seu centrinho vai precisar de você.

- Na Recepção, vá ao centro acadêmico do seu curso. A lista está em [Cursos e CAs](/guide/cursos).
- Quando a lista de tarefas sair, ajude.
- No Caça, durma pouco, ria muito e cuide dos amigos.

[A PREENCHER: datas do próximo IntegraPoli.]$md$)

on conflict (slug) do update set
  parent_slug = excluded.parent_slug,
  position = excluded.position,
  title = excluded.title,
  description = excluded.description,
  body = excluded.body
-- md5 do texto de cada página em 20261218220514_create_pages.sql (igual ao de produção em 2026-12-20).
where (public.pages.slug, md5(public.pages.body)) in (values
  ('ingressante', 'f9090015f70347fa8dff138ffe8ddbf3'),
  ('cursos', '6f583e0c005ec6af5d040d5945e65e54'),
  ('tradicoes', 'c82ec47045215093b7f94b5914b686e8'),
  ('extensao', '916c23b3498a33d78fd2c21f0d198fcd'),
  ('minerva', '1863494dd07d9674462a54559d0b1b18'),
  ('semana-de-recepcao', 'e9e1cd93f926051293d589e86f8d10c3'),
  ('documentos', 'e340d80fee2f7ecdddd1842a5eebe1e1'),
  ('bandejoes', '3a7c82437d69690c80ecfcb9e0f4eba4'),
  ('salas', '1f4cc1710923cd067c37d5d311c2e36d')
);
