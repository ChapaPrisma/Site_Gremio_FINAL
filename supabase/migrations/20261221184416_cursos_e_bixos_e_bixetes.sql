-- Página de cada curso e "Bixos e bixetes", trazidas do site antigo (branch
-- tabela-e-notificacao-para-sbb: aluno/cursos/<curso>/, assets/js/dados/cursos.js,
-- assets/dados/disciplinas.json, assets/js/dados/predios-poli.js e
-- aluno/tradicoes/bixos-e-bixetes/). Fatos que vêm de lá estão com [A CONFERIR: ...]; o que falta
-- de todo, com [A PREENCHER: ...]. Ver docs/migracao.md.
--
-- NÃO APLICADA EM PRODUÇÃO: a main lê public.pages, e estas páginas só valem quando a branch
-- feat/migracao-site-antigo virar a principal.
--
-- Só cria páginas novas, filhas de cursos e de tradicoes (que já existem desde
-- 20261218220514_create_pages.sql). Não mexe em nenhuma página que já exista: com
-- "on conflict do nothing", uma página com o mesmo slug, criada ou editada no painel, fica como
-- está. Pode rodar mais de uma vez, antes ou depois de 20261220224957 e 20261220225239.
--
-- Os cursos seguem os 11 guias do site antigo: Materiais, Metalúrgica e Nuclear ficam numa página,
-- e Minas e Petróleo noutra, porque começam juntos num ciclo básico comum. Sem fotos de turma e sem
-- nomes de pessoas. A lista de matérias do primeiro semestre é a do currículo no JupiterWeb, que o
-- site antigo guardou em dezembro de 2026.

insert into public.pages (slug, parent_slug, position, title, description, body) values

-- Cursos ----------------------------------------------------------------------------------------

('engenharia-civil', 'cursos', 1, 'Engenharia Civil',
 'As matérias do primeiro semestre, o centro acadêmico e o prédio da Engenharia Civil.',
 $md$Centro acadêmico: **CEC**, o Centro Acadêmico de Engenharia Civil. Instagram: [@cecpoliusp](https://www.instagram.com/cecpoliusp/).

Reúne os estudantes da grande área da Engenharia Civil. [A CONFERIR: do site antigo]

## Matérias do primeiro semestre

As obrigatórias do primeiro semestre no currículo do curso:

- **2000101** Fundamentos Científicos e Modelagem para Engenharia I, 23 créditos
- **PTR3111** Geomática I, 4 créditos-aula + 2 créditos-trabalho
- **MAC2166** Introdução à Computação, 4 créditos
- **0313101** Introdução à Engenharia Civil, 2 créditos-aula + 1 crédito-trabalho
- **PMT3130** Química dos Materiais Aplicada às Engenharias Civil e Ambiental, 2 créditos
- **PCC3100** Representação Gráfica para Projeto, 3 créditos-aula + 1 crédito-trabalho

A grade completa, com os outros semestres, está no [JupiterWeb](https://uspdigital.usp.br/jupiterweb/listarGradeCurricular?codcg=3&codcur=3023&codhab=3000&tipo=N).

[A CONFERIR: lista do site antigo, tirada do JupiterWeb em dezembro de 2026; o currículo de 2027 pode mudar]

## Onde fica

Nos primeiros anos, as aulas são no Biênio. Depois, a Civil vai para o prédio da Civil e Ambiental, na Av. Prof. Almeida Prado, travessa do Biênio, 83, a uns 3 minutos a pé do Biênio. O mapa está em [Onde fica cada engenharia](/guide/buildings).

[A CONFERIR: endereço e minutos a pé, do site antigo]

## O centrinho

[A PREENCHER: onde fica o centrinho do CEC e como ele é.]

## Dicas do CA

[A PREENCHER: dicas do CEC para o primeiro semestre: as matérias que mais pesam e como se organizar.]$md$),

('engenharia-ambiental', 'cursos', 2, 'Engenharia Ambiental',
 'As matérias do primeiro semestre, o centro acadêmico e o prédio da Engenharia Ambiental.',
 $md$Centro acadêmico: **CAEA**, o Centro Acadêmico de Engenharia Ambiental. Instagram: [@caeapoliusp](https://www.instagram.com/caeapoliusp/).

Fundado em 2016, organiza o "Tô na Poli, e agora?" e a Semana de Engenharia Ambiental. [A CONFERIR: do site antigo]

## Matérias do primeiro semestre

As obrigatórias do primeiro semestre no currículo do curso:

- **MAT3457** Álgebra Linear I, 4 créditos
- **MAT2453** Cálculo Diferencial e Integral I, 6 créditos
- **2000101** Fundamentos Científicos e Modelagem para Engenharia I, 23 créditos
- **MAC2166** Introdução à Computação, 4 créditos
- **PHA3101** Introdução à Engenharia Ambiental, 3 créditos
- **PMT3130** Química dos Materiais Aplicada às Engenharias Civil e Ambiental, 2 créditos
- **PCC3100** Representação Gráfica para Projeto, 3 créditos-aula + 1 crédito-trabalho

A grade completa, com os outros semestres, está no [JupiterWeb](https://uspdigital.usp.br/jupiterweb/listarGradeCurricular?codcg=3&codcur=3152&codhab=3000&tipo=N).

[A CONFERIR: lista do site antigo, tirada do JupiterWeb em dezembro de 2026; o currículo de 2027 pode mudar]

## Onde fica

Nos primeiros anos, as aulas são no Biênio. Depois, a Ambiental vai para o prédio da Civil e Ambiental, na Av. Prof. Almeida Prado, travessa do Biênio, 83, a uns 3 minutos a pé do Biênio. O mapa está em [Onde fica cada engenharia](/guide/buildings).

[A CONFERIR: endereço e minutos a pé, do site antigo]

## O centrinho

[A PREENCHER: onde fica o centrinho do CAEA e como ele é.]

## Dicas do CA

[A PREENCHER: dicas do CAEA para o primeiro semestre: as matérias que mais pesam e como se organizar.]$md$),

('engenharia-eletrica', 'cursos', 3, 'Engenharia Elétrica',
 'As matérias do primeiro semestre, o centro acadêmico e o prédio da Engenharia Elétrica.',
 $md$Centro acadêmico: **CEE**, o Centro Acadêmico de Engenharia Elétrica e de Computação. Instagram: [@ceepoliusp](https://www.instagram.com/ceepoliusp/).

Tem mais de 65 anos de história. [A CONFERIR: do site antigo]

No JupiterWeb, a Elétrica começa por um ciclo básico comum; a ênfase vem depois.

## Matérias do primeiro semestre

As obrigatórias do primeiro semestre no currículo do curso:

- **MAT3457** Álgebra Linear I, 4 créditos
- **MAT2453** Cálculo Diferencial e Integral I, 6 créditos
- **PEA3100** Energia, Meio Ambiente e Sustentabilidade, 4 créditos
- **4323101** Física I, 3 créditos
- **PMT3100** Fundamentos de Ciência e Engenharia dos Materiais, 2 créditos
- **MAC2166** Introdução à Computação, 4 créditos
- **PMT3131** Química dos Materiais Aplicada à Engenharia Elétrica, 2 créditos
- **PCC3100** Representação Gráfica para Projeto, 3 créditos-aula + 1 crédito-trabalho

Optativas no mesmo semestre: Circuitos e Energia 1 (0323124), Mecânica e Materiais 1 (0323126), Microcontroladores 1 (0323128), Módulo de Fundamentos 1 (0323122), Projeto Integrativo 1 (0323120).

A grade completa, com os outros semestres, está no [JupiterWeb](https://uspdigital.usp.br/jupiterweb/listarGradeCurricular?codcg=3&codcur=3033&codhab=0&tipo=N).

[A CONFERIR: lista do site antigo, tirada do JupiterWeb em dezembro de 2026; o currículo de 2027 pode mudar]

## Onde fica

Nos primeiros anos, as aulas são no Biênio. Depois, a Elétrica vai para o prédio da Elétrica e Computação, na Av. Prof. Luciano Gualberto, travessa do Politécnico, 158, a uns 5 minutos a pé do Biênio. O mapa está em [Onde fica cada engenharia](/guide/buildings).

[A CONFERIR: endereço e minutos a pé, do site antigo]

## O centrinho

O centrinho do CEE tem salas de estudo individuais e coletivas.

[A CONFERIR: do site antigo, que citava a página da Poli para os ingressantes de 2026]

## Dicas do CA

[A PREENCHER: dicas do CEE para o primeiro semestre: as matérias que mais pesam e como se organizar.]

Também do CEE: [Engenharia de Computação](/guide/engenharia-de-computacao).$md$),

('engenharia-de-computacao', 'cursos', 4, 'Engenharia de Computação',
 'As matérias do primeiro semestre, o centro acadêmico e o prédio da Engenharia de Computação.',
 $md$Centro acadêmico: **CEE**, o Centro Acadêmico de Engenharia Elétrica e de Computação. Instagram: [@ceepoliusp](https://www.instagram.com/ceepoliusp/).

Tem mais de 65 anos de história. [A CONFERIR: do site antigo]

## Matérias do primeiro semestre

As obrigatórias do primeiro semestre no currículo do curso:

- **2000101** Fundamentos Científicos e Modelagem para Engenharia I, 23 créditos
- **PMT3100** Fundamentos de Ciência e Engenharia dos Materiais, 2 créditos
- **MAC2166** Introdução à Computação, 4 créditos
- **PCS3100** Introdução à Engenharia de Computação, 4 créditos-aula + 1 crédito-trabalho
- **PMT3131** Química dos Materiais Aplicada à Engenharia Elétrica, 2 créditos
- **PCC3100** Representação Gráfica para Projeto, 3 créditos-aula + 1 crédito-trabalho

A grade completa, com os outros semestres, está no [JupiterWeb](https://uspdigital.usp.br/jupiterweb/listarGradeCurricular?codcg=3&codcur=3123&codhab=3000&tipo=N).

[A CONFERIR: lista do site antigo, tirada do JupiterWeb em dezembro de 2026; o currículo de 2027 pode mudar]

## Onde fica

Nos primeiros anos, as aulas são no Biênio. Depois, a Computação vai para o prédio da Elétrica e Computação, na Av. Prof. Luciano Gualberto, travessa do Politécnico, 158, a uns 5 minutos a pé do Biênio. O mapa está em [Onde fica cada engenharia](/guide/buildings).

[A CONFERIR: endereço e minutos a pé, do site antigo]

## O centrinho

O centrinho do CEE tem salas de estudo individuais e coletivas.

[A CONFERIR: do site antigo, que citava a página da Poli para os ingressantes de 2026]

## Dicas do CA

[A PREENCHER: dicas do CEE para o primeiro semestre: as matérias que mais pesam e como se organizar.]

Também do CEE: [Engenharia Elétrica](/guide/engenharia-eletrica).$md$),

('engenharia-mecanica', 'cursos', 5, 'Engenharia Mecânica',
 'As matérias do primeiro semestre, o centro acadêmico e o prédio da Engenharia Mecânica.',
 $md$Centro acadêmico: **CAM**, o Centro Acadêmico de Mecânica e Mecatrônica. Instagram: [@campoliusp](https://www.instagram.com/campoliusp/).

## Matérias do primeiro semestre

As obrigatórias do primeiro semestre no currículo do curso:

- **MAT3457** Álgebra Linear I, 4 créditos
- **MAT2453** Cálculo Diferencial e Integral I, 6 créditos
- **4323101** Física I, 3 créditos
- **MAC2166** Introdução à Computação, 4 créditos
- **PQI3120** Química Tecnológica, 4 créditos
- **PCC3100** Representação Gráfica para Projeto, 3 créditos-aula + 1 crédito-trabalho

A grade completa, com os outros semestres, está no [JupiterWeb](https://uspdigital.usp.br/jupiterweb/listarGradeCurricular?codcg=3&codcur=3045&codhab=3000&tipo=N).

[A CONFERIR: lista do site antigo, tirada do JupiterWeb em dezembro de 2026; o currículo de 2027 pode mudar]

## Onde fica

Nos primeiros anos, as aulas são no Biênio. Depois, a Mecânica vai para o prédio da Mecânica, Mecatrônica e Naval, na Av. Prof. Mello Moraes, 2231, a uns 6 minutos a pé do Biênio. O mapa está em [Onde fica cada engenharia](/guide/buildings).

[A CONFERIR: endereço e minutos a pé, do site antigo]

## O centrinho

O centrinho do CAM fica no prédio da Mecânica, Mecatrônica e Naval, com sofá, videogame, televisão e sinuca.

[A CONFERIR: do site antigo, que citava a página da Poli para os ingressantes de 2026]

## Dicas do CA

[A PREENCHER: dicas do CAM para o primeiro semestre: as matérias que mais pesam e como se organizar.]

Também do CAM: [Engenharia Mecatrônica](/guide/engenharia-mecatronica).$md$),

('engenharia-mecatronica', 'cursos', 6, 'Engenharia Mecatrônica',
 'As matérias do primeiro semestre, o centro acadêmico e o prédio da Engenharia Mecatrônica.',
 $md$Centro acadêmico: **CAM**, o Centro Acadêmico de Mecânica e Mecatrônica. Instagram: [@campoliusp](https://www.instagram.com/campoliusp/).

## Matérias do primeiro semestre

As obrigatórias do primeiro semestre no currículo do curso:

- **PMT3100** Fundamentos de Ciência e Engenharia dos Materiais, 2 créditos
- **2000121** Fundamentos e Modelagem para Engenharia I, 14 créditos
- **PCC3103** Geometria e Representação Gráficas para Engenharia, 2 créditos
- **MAC2166** Introdução à Computação, 4 créditos
- **PMR0180** Introdução à Engenharia Mecatrônica, 4 créditos
- **PMT3131** Química dos Materiais Aplicada à Engenharia Elétrica, 2 créditos

A grade completa, com os outros semestres, está no [JupiterWeb](https://uspdigital.usp.br/jupiterweb/listarGradeCurricular?codcg=3&codcur=3113&codhab=3000&tipo=N).

[A CONFERIR: lista do site antigo, tirada do JupiterWeb em dezembro de 2026; o currículo de 2027 pode mudar]

## Onde fica

Nos primeiros anos, as aulas são no Biênio. Depois, a Mecatrônica vai para o prédio da Mecânica, Mecatrônica e Naval, na Av. Prof. Mello Moraes, 2231, a uns 6 minutos a pé do Biênio. O mapa está em [Onde fica cada engenharia](/guide/buildings).

[A CONFERIR: endereço e minutos a pé, do site antigo]

## O centrinho

O centrinho do CAM fica no prédio da Mecânica, Mecatrônica e Naval, com sofá, videogame, televisão e sinuca.

[A CONFERIR: do site antigo, que citava a página da Poli para os ingressantes de 2026]

## Dicas do CA

[A PREENCHER: dicas do CAM para o primeiro semestre: as matérias que mais pesam e como se organizar.]

Também do CAM: [Engenharia Mecânica](/guide/engenharia-mecanica).$md$),

('engenharia-naval', 'cursos', 7, 'Engenharia Naval',
 'As matérias do primeiro semestre, o centro acadêmico e o prédio da Engenharia Naval.',
 $md$Centro acadêmico: **CEN**, o Centro Acadêmico de Engenharia Naval. Instagram: [@cenpoliusp](https://www.instagram.com/cenpoliusp/).

Recebe os estudantes da Naval com eventos de integração. [A CONFERIR: do site antigo]

## Matérias do primeiro semestre

As obrigatórias do primeiro semestre no currículo do curso:

- **2000101** Fundamentos Científicos e Modelagem para Engenharia I, 23 créditos
- **PCC3103** Geometria e Representação Gráficas para Engenharia, 2 créditos
- **MAC2166** Introdução à Computação, 4 créditos
- **PNV1100** Introdução ao Projeto de Engenharia, 4 créditos-aula + 3 créditos-trabalho
- **PQI3140** Laboratório de Fundamentos das Transformações Químicas, 2 créditos

A grade completa, com os outros semestres, está no [JupiterWeb](https://uspdigital.usp.br/jupiterweb/listarGradeCurricular?codcg=3&codcur=3073&codhab=3000&tipo=N).

[A CONFERIR: lista do site antigo, tirada do JupiterWeb em dezembro de 2026; o currículo de 2027 pode mudar]

## Onde fica

Nos primeiros anos, as aulas são no Biênio. Depois, a Naval vai para o prédio da Mecânica, Mecatrônica e Naval, na Av. Prof. Mello Moraes, 2231, a uns 6 minutos a pé do Biênio. O mapa está em [Onde fica cada engenharia](/guide/buildings).

[A CONFERIR: endereço e minutos a pé, do site antigo]

## O centrinho

[A PREENCHER: onde fica o centrinho do CEN e como ele é.]

## Dicas do CA

[A PREENCHER: dicas do CEN para o primeiro semestre: as matérias que mais pesam e como se organizar.]$md$),

('engenharia-de-producao', 'cursos', 8, 'Engenharia de Produção',
 'As matérias do primeiro semestre, o centro acadêmico e o prédio da Engenharia de Produção.',
 $md$Centro acadêmico: **CAEP**, o Centro Acadêmico de Engenharia de Produção. Instagram: [@caepusp](https://www.instagram.com/caepusp/).

Organiza a SEGEP, a Semana Acadêmica de Engenharia de Produção, e o CAEPré-cálculo. [A CONFERIR: do site antigo]

## Matérias do primeiro semestre

As obrigatórias do primeiro semestre no currículo do curso:

- **2000101** Fundamentos Científicos e Modelagem para Engenharia I, 23 créditos
- **MAC2166** Introdução à Computação, 4 créditos
- **PNV1100** Introdução ao Projeto de Engenharia, 4 créditos-aula + 3 créditos-trabalho
- **PCC3100** Representação Gráfica para Projeto, 3 créditos-aula + 1 crédito-trabalho
- **PQI3105** Transformações Químicas para Engenharia, 4 créditos

A grade completa, com os outros semestres, está no [JupiterWeb](https://uspdigital.usp.br/jupiterweb/listarGradeCurricular?codcg=3&codcur=3084&codhab=3000&tipo=N).

[A CONFERIR: lista do site antigo, tirada do JupiterWeb em dezembro de 2026; o currículo de 2027 pode mudar]

## Onde fica

Nos primeiros anos, as aulas são no Biênio. Depois, a Produção vai para o prédio da Produção, na Av. Prof. Almeida Prado, travessa do Politécnico, 128, colado ao Biênio, a 1 minuto a pé. O mapa está em [Onde fica cada engenharia](/guide/buildings).

[A CONFERIR: endereço e minutos a pé, do site antigo]

## O centrinho

[A PREENCHER: onde fica o centrinho do CAEP e como ele é.]

## Dicas do CA

[A PREENCHER: dicas do CAEP para o primeiro semestre: as matérias que mais pesam e como se organizar.]$md$),

('engenharia-quimica', 'cursos', 9, 'Engenharia Química',
 'As matérias do primeiro semestre, o centro acadêmico e o prédio da Engenharia Química.',
 $md$Centro acadêmico: **AEQ**, a Associação da Engenharia Química. Instagram: [@aeqpoliusp](https://www.instagram.com/aeqpoliusp/).

É o lugar dos estudantes da Química para conviver e descansar. [A CONFERIR: do site antigo]

## Matérias do primeiro semestre

As obrigatórias do primeiro semestre no currículo do curso:

- **2000101** Fundamentos Científicos e Modelagem para Engenharia I, 23 créditos
- **PQI3111** Introdução à Engenharia Química, 2 créditos
- **QFL2131** Química Geral I, 6 créditos
- **PCC3100** Representação Gráfica para Projeto, 3 créditos-aula + 1 crédito-trabalho

A grade completa, com os outros semestres, está no [JupiterWeb](https://uspdigital.usp.br/jupiterweb/listarGradeCurricular?codcg=3&codcur=3093&codhab=3000&tipo=N).

[A CONFERIR: lista do site antigo, tirada do JupiterWeb em dezembro de 2026; o currículo de 2027 pode mudar]

## Onde fica

Nos primeiros anos, as aulas são no Biênio. Depois, a Química vai para o prédio da Engenharia Química, na Av. Prof. Lineu Prestes, 580, Conjunto das Químicas, Bloco 18, o único longe dos outros: uns 16 minutos a pé do Biênio, com uns 30 m de subida. O mapa está em [Onde fica cada engenharia](/guide/buildings).

[A CONFERIR: endereço e minutos a pé, do site antigo]

## O centrinho

O centrinho da AEQ fica no prédio da Engenharia Química, ao lado do bandejão.

[A CONFERIR: do site antigo, que citava a página da Poli para os ingressantes de 2026]

## Dicas do CA

[A PREENCHER: dicas da AEQ para o primeiro semestre: as matérias que mais pesam e como se organizar.]$md$),

('engenharia-materiais-metalurgica-nuclear', 'cursos', 10, 'Engenharia de Materiais, Metalúrgica e Nuclear',
 'As matérias do primeiro semestre, o centro acadêmico e o prédio da Engenharia de Materiais, Metalúrgica e Nuclear.',
 $md$Centro acadêmico: **CMR**, o Centro Moraes Rêgo. Instagram: [@cmr.poli](https://www.instagram.com/cmr.poli/).

Reúne os estudantes de Engenharia de Materiais, Metalúrgica, Nuclear, de Minas e de Petróleo. [A CONFERIR: do site antigo]

Os três cursos estão numa página só porque, no JupiterWeb, começam por um ciclo básico comum, e a escolha vem depois.

## Matérias do primeiro semestre

As obrigatórias do primeiro semestre no currículo do curso:

- **2000101** Fundamentos Científicos e Modelagem para Engenharia I, 23 créditos
- **PQI3101** Fundamentos das Transformações Químicas, 3 créditos
- **MAC2166** Introdução à Computação, 4 créditos
- **PMT3101** Introdução à Engenharia Metalúrgica, de Materiais e Nuclear, 4 créditos
- **PCC3100** Representação Gráfica para Projeto, 3 créditos-aula + 1 crédito-trabalho

A grade completa, com os outros semestres, está no [JupiterWeb](https://uspdigital.usp.br/jupiterweb/listarGradeCurricular?codcg=3&codcur=3201&codhab=0&tipo=N).

[A CONFERIR: lista do site antigo, tirada do JupiterWeb em dezembro de 2026; o currículo de 2027 pode mudar]

## Onde fica

Nos primeiros anos, as aulas são no Biênio. Depois, os três cursos vão para o prédio da Metalúrgica, Materiais e Nuclear, na Av. Prof. Mello Moraes, 2463, a uns 7 minutos a pé do Biênio. A Nuclear tem parte das aulas no IPEN. O mapa está em [Onde fica cada engenharia](/guide/buildings).

[A CONFERIR: endereço e minutos a pé, do site antigo]

## O centrinho

[A PREENCHER: onde fica o centrinho do CMR e como ele é.]

## Dicas do CA

[A PREENCHER: dicas do CMR para o primeiro semestre: as matérias que mais pesam e como se organizar.]

Também do CMR: [Engenharia de Minas e Petróleo](/guide/engenharia-minas-petroleo).$md$),

('engenharia-minas-petroleo', 'cursos', 11, 'Engenharia de Minas e Petróleo',
 'As matérias do primeiro semestre, o centro acadêmico e o prédio da Engenharia de Minas e Petróleo.',
 $md$Centro acadêmico: **CMR**, o Centro Moraes Rêgo. Instagram: [@cmr.poli](https://www.instagram.com/cmr.poli/).

Reúne os estudantes de Engenharia de Materiais, Metalúrgica, Nuclear, de Minas e de Petróleo. [A CONFERIR: do site antigo]

Os dois cursos estão numa página só porque, no JupiterWeb, começam por um ciclo básico comum, e a escolha vem depois.

## Matérias do primeiro semestre

As obrigatórias do primeiro semestre no currículo do curso:

- **2000101** Fundamentos Científicos e Modelagem para Engenharia I, 23 créditos
- **PQI3101** Fundamentos das Transformações Químicas, 3 créditos
- **MAC2166** Introdução à Computação, 4 créditos
- **PMI0111** Introdução à Engenharia de Minas, 2 créditos
- **PCC3100** Representação Gráfica para Projeto, 3 créditos-aula + 1 crédito-trabalho

A grade completa, com os outros semestres, está no [JupiterWeb](https://uspdigital.usp.br/jupiterweb/listarGradeCurricular?codcg=3&codcur=3251&codhab=0&tipo=N).

[A CONFERIR: lista do site antigo, tirada do JupiterWeb em dezembro de 2026; o currículo de 2027 pode mudar]

## Onde fica

Nos primeiros anos, as aulas são no Biênio. Depois, os dois cursos vão para o prédio de Minas e Petróleo, na Av. Prof. Mello Moraes, 2373, a uns 6 minutos a pé do Biênio. O mapa está em [Onde fica cada engenharia](/guide/buildings).

[A CONFERIR: endereço e minutos a pé, do site antigo]

## O centrinho

[A PREENCHER: onde fica o centrinho do CMR e como ele é.]

## Dicas do CA

[A PREENCHER: dicas do CMR para o primeiro semestre: as matérias que mais pesam e como se organizar.]

Também do CMR: [Engenharia de Materiais, Metalúrgica e Nuclear](/guide/engenharia-materiais-metalurgica-nuclear).$md$),

-- Tradições -------------------------------------------------------------------------------------

('bixos-e-bixetes', 'tradicoes', 4, 'Bixos e bixetes',
 'Para quem acabou de entrar: como costumam ser as primeiras semanas na Poli e por onde começar.',
 $md$Depois de meses de Fuvest, Enem ou Provão Paulista, você entrou. Agora o adversário é outro.

## As primeiras semanas

Você vai receber muito papel na Semana de Recepção, ser chamado por todos os grupos de extensão e se sentir perdido. Ninguém lê todos os papéis: você aprende conforme precisa.

- Você vai ganhar várias famílias na Poli: no esporte, nos grupos, no seu curso. Cada uma com um nome diferente.
- No fim, todo mundo passa. Nem sempre na primeira vez, mas passa.

## Por onde começar

- O [Manual do bixo](/guide/first-steps) passa pelas ferramentas do site, na ordem em que você vai precisar delas.
- Matrícula, carteirinha, bandejão e sala de aula estão no [Guia do ingressante](/guide/ingressante).
- O seu curso e o seu centro acadêmico estão em [Cursos e CAs](/guide/cursos).

## Do arquivo

Em fevereiro de 2015, a capa de O Politécnico, o jornal dos alunos, recebia os calouros com a manchete "Bem-vindos, bixos e bixetes!". [A CONFERIR: edição do arquivo do jornal, citada pelo site antigo]

[Ver no YouTube o vídeo "Aproveitassapora"](https://www.youtube.com/watch?v=jUYfn6MdIv4), da série #APoliEhFoda, do Politécnicos.$md$)

on conflict (slug) do nothing;
