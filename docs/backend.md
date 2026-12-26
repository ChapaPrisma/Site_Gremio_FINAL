# Backend

O que existe no Supabase, de onde vêm os dados, quem pode ver e mudar o quê, e como conferir que está funcionando. Uma seção por funcionalidade. Toda mudança no backend atualiza esta página.

O banco é o projeto `site-gremio` no Supabase ([README](../README.md#serviços-e-acessos)). Cada mudança nele é uma migração em [supabase/migrations/](../supabase/migrations/).

## Regras gerais

- **Site e app só leem e escrevem pela API do Supabase, com a chave publicável.** Quem pode o quê é decidido pelas políticas de RLS de cada tabela, no servidor.
- **O schema `public` é o que a API expõe.** Funções e registros internos ficam no schema `private`, que a API não enxerga.
- **Dados de outros sistemas são buscados pelo servidor e guardados no banco**, e o app nunca chama esses sistemas direto. Assim, uma mudança na fonte se corrige num lugar só, sem atualizar o app, e uma queda da fonte não apaga o que já foi buscado.

## Cardápio dos bandejões

**O que é:** o cardápio de almoço e jantar dos restaurantes Central, Física, Químicas e Prefeitura, da semana que a USP publicou.

**De onde vem:** da mesma chamada que a [página pública de cardápio da USP](https://uspdigital.usp.br/rucard/Jsp/cardapioSAS.jsp?codrtn=6) faz. Ela não pede login nem chave. A USP só publica a semana corrente.

**Por onde passa:**

1. A cada 3 horas, o pg_cron (agendador dentro do banco) roda `private.sync_menus()`.
2. A função pede à USP o cardápio de cada restaurante, pela extensão `http`. A resposta vem em JavaScript (protocolo DWR) e é convertida para JSON por `private.parse_menu_response()`.
3. `private.save_menus()` grava uma linha por restaurante, dia e refeição em `public.menus`. Ela só regrava o que mudou, então `updated_at` diz quando a USP mudou o cardápio, e não quando a busca rodou.
4. Cada busca, certa ou errada, fica em `private.menu_sync_log`, que guarda os últimos 30 dias. Quando dá certo, `public.restaurants.menu_checked_at` é atualizado.
5. Site e app leem `restaurants` e `menus` ([src/lib/menus.ts](../src/lib/menus.ts)) e guardam uma cópia no aparelho, para abrir sem internet.

**Tabelas:**

| Tabela | O que guarda | Quem lê | Quem escreve |
|---|---|---|---|
| `public.restaurants` | Os 4 restaurantes (o id é o código da USP), a ordem de exibição e a última busca certa | Qualquer pessoa | Só migrações |
| `public.menus` | Itens, se está fechado, calorias e observações, por restaurante, dia e refeição | Qualquer pessoa | Só a função de busca |
| `private.menu_sync_log` | Resultado de cada busca | Ninguém pela API | Só a função de busca |

**Se a USP cair ou mudar o formato:** o restaurante que falhou fica como estava e o erro vai para o registro. Os outros restaurantes seguem normais, e o site mostra o último cardápio buscado, com a data da última busca certa.

**Como conferir** (no SQL Editor do Supabase):

```sql
-- As últimas buscas, por restaurante
select * from private.menu_sync_log order by id desc limit 8;
-- As execuções do agendador
select status, start_time, return_message from cron.job_run_details order by start_time desc limit 5;
-- Buscar agora, sem esperar o agendador
select private.sync_menus();
```

**Frágil ou pendente:**

- A chamada imita a página pública da USP. Se a USP mudar a página, a busca quebra e o registro mostra o erro: ajusta-se `private.sync_menus()` numa migração nova.
- A conversão para JSON põe aspas em tudo que parece nome de campo (`,nome:`). Um item de cardápio com uma vírgula colada a uma palavra e dois-pontos (como `arroz,feijão:`) quebraria a conversão daquele restaurante. Até hoje, os itens vêm separados por `<br>`.
- Endereço, horários e como chegar a cada restaurante não vêm por essa rota. Entram como conteúdo do Grêmio (apoio ao ingressante).
- Café da manhã não aparece: essa rota só publica almoço e jantar.

## Páginas de conteúdo

**O que é:** os textos da aba **Guia**: o guia do ingressante e suas páginas (semana de recepção, documentos, bandejões, salas, matrícula e bolsas), cursos e CAs, tradições (uma página para o BichUSP, o InterUSP e o IntegraPoli), extensão, Minerva, parcerias, contato, festas, esportes e cultura, e O Grêmio e suas páginas (projetos, serviços, representação discente, jornal O Politécnico). Por que no banco, e não em arquivos: [decisão 0008](decisoes/0008-conteudo-no-banco.md).

**Por onde passa:**

1. Cada página é uma linha de `public.pages`, com o texto em Markdown.
2. Site e app buscam **todas** as páginas de uma vez ([src/lib/pages.ts](../src/lib/pages.ts)) e guardam uma cópia no aparelho. Assim, uma visita ao guia já deixa todas as páginas disponíveis sem internet.
3. No build do site, a mesma busca gera um HTML por página, com título e descrição ([src/app/guide/[slug].tsx](../src/app/guide/[slug].tsx)). O texto em si chega do banco depois que a página abre.

**Tabela:**

| Coluna | O que guarda |
|---|---|
| `slug` | O endereço: `bandejoes` vira `/guide/bandejoes`. Só minúsculas, números e hífen |
| `parent_slug` | A página de cima. Vazio nas páginas da primeira tela do guia |
| `position` | A ordem entre as páginas irmãs |
| `title`, `description` | O título e um resumo de pelo menos 20 caracteres, que aparece na lista do guia, nos buscadores e na prévia de links |
| `body` | O texto, em Markdown |
| `updated_at` | Muda sozinho a cada edição. A página mostra "Atualizado em" |

Qualquer pessoa lê. Pela API ninguém escreve: por enquanto, só quem tem acesso ao painel do Supabase. Com o login, cada entidade vai editar as suas páginas.

**Como editar um texto:** no painel do Supabase, *Table Editor* > `pages`, edite a linha. A mudança vale na hora no site e no app. O HTML com título e descrição de uma página **nova** só sai no build seguinte, a cada merge na `main`.

**Markdown aceito** ([src/lib/markdown.ts](../src/lib/markdown.ts)):

```markdown
## Seção
### Subseção
Linhas seguidas formam um parágrafo; uma linha em branco separa parágrafos.
- item de lista, com **negrito**
- [link para outro site](https://exemplo.com), [e-mail](mailto:alguem@exemplo.com) ou [página do site](/menu)
```

Um link com outro tipo de endereço aparece como texto, para que um texto editado no banco não consiga rodar código no site. O que o Grêmio ainda não informou fica como `[A PREENCHER: ...]`, visível.

**Como conferir:**

```sql
-- A árvore do guia
select coalesce(parent_slug, '(primeira tela)') as acima, position, slug, title
from public.pages order by parent_slug nulls first, position;
-- O que ainda falta preencher
select slug from public.pages where body like '%[A PREENCHER%';
-- O que veio do site antigo e ainda precisa ser confirmado
select slug from public.pages where body like '%[A CONFERIR%';
```

**Textos do site antigo:** a migração [20261224231437_guia_textos_site_antigo.sql](../supabase/migrations/20261224231437_guia_textos_site_antigo.sql) reescreve os textos do guia do ingressante, de cursos e CAs, tradições, extensão e Minerva a partir do site antigo, e cria as páginas de matrícula, bolsas, BichUSP, InterUSP e IntegraPoli. Só reescreveu páginas que ainda tinham o texto da criação da tabela (conferido pelo md5).

A migração [20261224231439_cursos_e_bixos_e_bixetes.sql](../supabase/migrations/20261224231439_cursos_e_bixos_e_bixetes.sql) cria a página de cada curso, filhas de `cursos` (11 páginas: Materiais, Metalúrgica e Nuclear numa só, e Minas e Petróleo noutra, como no site antigo), e Bixos e bixetes, filha de `tradicoes`. Cada página de curso tem o centro acadêmico, as matérias do primeiro semestre do JupiterWeb, o prédio e lugares `[A PREENCHER]` para as dicas do CA. As páginas de O Grêmio, Festas, esportes e cultura, Conexão com empresas e Contato vieram em `20261224231225_paginas_institucionais_site_antigo`. As três, e a `20261224231442_guia_salas_liga_ferramenta`, foram aplicadas em 2026-12-24, no merge do site novo (#26).

**Frágil ou pendente:**

- Não há histórico de edições: uma edição errada só se desfaz reescrevendo o texto.
- Apagar uma página que tem páginas abaixo dá erro, de propósito. Mude ou apague primeiro as de baixo.
- Mudar o `slug` de uma página quebra os links antigos para ela, inclusive os de outros textos.

## Agenda

**O que é:** as datas da aba **Agenda**, por trilha. Hoje só há datas do Calendário Escolar 2027 da USP, em três trilhas: aulas, feriados e recessos; matrícula e prazos no Júpiter; ingressantes pela Fuvest. As trilhas de provas, centros acadêmicos, Atlética, grupos de extensão e palestras já podem ser escolhidas e aparecem como "Sem datas ainda" até haver datas com fonte. Depois do login, cada entidade cadastra as suas ([decisão 0004](decisoes/0004-modelo-de-acesso.md)).

**De onde vem:** do [PDF do Calendário Escolar 2027](https://prg.usp.br/wp-content/uploads/Calendario-Escolar-2027.pdf) da Pró-Reitoria de Graduação, conferido data a data. As datas entraram pela migração `create_events`. Nenhuma busca automática: a USP publica um PDF por ano.

**Por onde passa:**

1. Cada data é uma linha de `public.events`.
2. Site e app buscam todas de uma vez ([src/lib/agenda.ts](../src/lib/agenda.ts)) e guardam uma cópia no aparelho, para abrir sem internet.
3. A pessoa escolhe o que acompanha, como importante ou discreto. A escolha fica só no aparelho dela (`agenda:following`, [src/hooks/use-following.ts](../src/hooks/use-following.ts)) e não vai para o banco.
4. O ano, a grade do mês, a lista e o arquivo `.ics` são montados no aparelho ([src/lib/calendar.ts](../src/lib/calendar.ts)) com essa escolha ([src/lib/tracks.ts](../src/lib/tracks.ts)) e com o dia de hoje no fuso de São Paulo.

**Tabela:**

| Coluna | O que guarda |
|---|---|
| `track` | O nome da trilha, igual ao de [src/lib/tracks.ts](../src/lib/tracks.ts): `CEC`, `Remo`, `Provas: Civil`. Para grupo de extensão, é o nome dele em `student_groups`. Um nome que não está lá vira uma trilha com o logo da Poli |
| `title`, `note` | O que acontece e um detalhe curto (horário, a quem vale) |
| `starts_on`, `ends_on` | Primeiro e último dia, de dia inteiro. Num evento de um dia só, os dois são iguais |
| `important` | Prazo que, perdido, custa a vaga, a matrícula ou a disciplina, e o início e o fim das aulas. Hoje não muda a tela: o que é importante, e o que leva alarme no `.ics`, é a pessoa que escolhe |
| `source_name`, `source_url` | De onde vem a data. Obrigatório: data sem fonte não entra |

Não há uma coluna de horário: todas as datas de hoje são de dia inteiro, e o horário vai em `note`. Um par `track` + `starts_on` + `title` não se repete.

**Quem pode o quê:** qualquer pessoa lê. Pela API ninguém escreve. Por enquanto, as datas entram por migração; com o login, cada entidade vai cadastrar as da sua trilha, com a permissão checada no servidor.

**Como acrescentar datas** (o calendário de 2028, por exemplo): uma migração nova, com uma linha por data e a fonte. Confira cada data no PDF, não numa cópia. O id de cada linha vira o identificador do evento no `.ics`: apagar e recriar uma data faz quem já importou o arquivo ficar com ela duplicada.

```sql
insert into public.events (track, title, starts_on, ends_on, important, note, source_name, source_url) values
  ('Aulas, feriados e recessos', 'Início das aulas do 1º semestre', 'AAAA-MM-DD', 'AAAA-MM-DD', true, null,
   'Calendário Escolar AAAA da Pró-Reitoria de Graduação da USP', '<endereço do PDF>');
```

**Como conferir:**

```sql
-- Datas por trilha, com o período coberto
select track, count(*), min(starts_on), max(ends_on) from public.events group by track order by track;
-- As próximas datas
select starts_on, ends_on, track, title from public.events where ends_on >= current_date order by starts_on limit 10;
```

**Frágil ou pendente:**

- Nada avisa quando o calendário do ano acaba: depois de 13 de dezembro de 2027 a lista fica vazia até alguém cadastrar 2028 (ver [pontos de falha](pontos-de-falha.md#datas-da-agenda)).
- O `.ics` não se atualiza sozinho. Quem quiser as datas novas baixa de novo. Uma assinatura (`webcal://`), que se atualiza, exigiria uma função no servidor que gere o arquivo.
- As datas que dependem da Poli ("a critério da Unidade") são as da USP, com essa observação. Os prazos próprios da Poli ainda não estão aqui.

## PDFs do Fuja

**O que é:** os 336 PDFs do Fuja (provas, blocos, simulados e guias), guardados no Supabase Storage. O Markdown de cada um fica no repositório. Por que assim: [decisão 0010](decisoes/0010-fujas-pdf-e-markdown.md). O padrão dos arquivos está em [fujas.md](fujas.md).

**Onde ficam:** no bucket `fujas`, criado pela migração `create_fujas_bucket`, com o mesmo caminho do repositório:

```text
https://pltakuckkespejbqgviw.supabase.co/storage/v1/object/public/fujas/<matéria>/<p2|p3>/<arquivo>.pdf
```

**Quem pode o quê:**

- Qualquer pessoa baixa um PDF pelo endereço dele, sem login.
- **Fechado desde 2026-12-23** ([migração](../supabase/migrations/20261224001911_close_fujas_bucket.sql)): enquanto o Fuja está oculto, nenhum PDF abre pelo link. Os arquivos continuam lá; como reabrir está em [fujas.md](fujas.md#fuja-oculto).
- Pela API pública ninguém lista, envia, troca nem apaga arquivos: o bucket não tem política em `storage.objects`. O que existe no bucket, a tela sabe pelo [catálogo](#catálogo-do-fuja), não pelo Storage.
- O bucket só aceita PDF, até 10 MB por arquivo.

**Cache:** cada arquivo vai com `Cache-Control: max-age=86400`. Um PDF corrigido com o mesmo nome pode levar até um dia para chegar a quem já o baixou ou ao cache do Supabase.

**Como enviar ou trocar um PDF:** pelo painel (*Storage* > `fujas`) ou pela linha de comando, logado com uma conta da organização (`npx supabase login`). Pela linha de comando, três cuidados que já deram problema:

- **O destino é o bucket, não a pasta.** `cp -r calculo-2 ss:///fujas` cria `fujas/calculo-2/...`; `cp -r calculo-2 ss:///fujas/calculo-2` cria `fujas/calculo-2/calculo-2/...`.
- **Caminho relativo, e rodando fora da pasta dos PDFs.** Um caminho começando por `C:` é lido como endereço remoto. E o comando cria uma pasta `supabase/.temp` onde roda: se for dentro da pasta enviada, ela sobe junto.
- **No Git Bash do Windows,** rode antes `export MSYS_NO_PATHCONV=1`. Sem isso, o `ss:///` vira um caminho de arquivo.

```sh
# de uma pasta com <pdfs>/<matéria>/<p2|p3>/*.pdf, só PDFs (o bucket recusa .md e .json)
npx supabase storage cp -r pdfs/calculo-2 ss:///fujas --remote=pltakuckkespejbqgviw --experimental \
  --cache-control "max-age=86400" --content-type application/pdf --yes
```

**Para apagar a pedido** (alguém que aparece nos créditos): apague o arquivo em *Storage* > `fujas` e avise quem mantém o Fuja para trocar o PDF por uma versão sem o nome.

**Cota:** 170 MB ocupam cerca de 17% do 1 GB do plano gratuito. O que pode apertar é o tráfego de download, dividido com o resto da organização; veja em *Organization* > *Usage*.

## Questões do Fuja

**O que é:** para cada matéria e prova (P2 ou P3) com `dados.json`, os tópicos, os padrões de questão (como reconhecer e como atacar), as provas analisadas e cada questão delas: número, valor, resumo, tópicos, padrões e a página do PDF do enunciado e da resolução. A tela `/fujas/<matéria>/<p2|p3>` monta com isso o Raio-X (em quantas provas cada tópico caiu e quanto vale), o banco de questões com filtro e o simulado.

**Como os dados chegam:**

1. Quem mantém o Fuja roda [scripts/fujas/questoes.mjs](../scripts/fujas/questoes.mjs) sobre a pasta do material e aplica o SQL gerado como migração ([passo a passo](fujas.md#material-novo-passo-a-passo)).
2. Site e app leem as cinco tabelas pela [src/lib/fuja-questions.ts](../src/lib/fuja-questions.ts), uma prova por vez, e guardam uma cópia no aparelho. As contas do Raio-X são feitas no aparelho, a partir das questões.
3. O simulado (prova escolhida, minutos e horário de término) fica só no aparelho, no armazenamento local. Nada vai para o servidor. A duração proposta é a da prova; sem ela, a sugerida da matéria (`mock_duration_min`); sem ela, a mediana das provas contadas (sem material complementar); sem nenhuma, 110 min. A tela diz de onde veio o número.

**Tabelas:**

| Tabela | O que guarda | Quem lê | Quem escreve |
|---|---|---|---|
| `public.fuja_taxonomies` | Uma linha por matéria e prova analisada: se a lista de tópicos ainda é proposta (`draft`), o resumo do que a prova cobra e a duração sugerida para o simulado (`mock_duration_min`, do `simulado.duracao` do `dados.json`, quando há). Apagar a linha apaga o resto em cascata | Qualquer pessoa | Só migrações |
| `public.fuja_topics` | Tópicos: slug, nome, grupo e ordem | Qualquer pessoa | Só migrações |
| `public.fuja_patterns` | Padrões: código (`P-LAGRANGE`), nome, como reconhecer, como atacar e ordem | Qualquer pessoa | Só migrações |
| `public.fuja_papers` | Provas analisadas: id (`MAT2454-2024-P2`), ano, duração quando se sabe, se é material complementar (fora das contas) e os PDFs do enunciado e da resolução, que apontam para `fuja_files` | Qualquer pessoa | Só migrações |
| `public.fuja_questions` | Questões: número, valor (vazio quando a prova não informa), resumo, tópicos e padrões (listas; o primeiro padrão é o principal), páginas e se foi anulada | Qualquer pessoa | Só migrações |

**Cuidados:**

- Os PDFs de `fuja_papers` apontam para `fuja_files` com checagem no fim da transação: o catálogo pode apagar e reinserir os PDFs de uma pasta, mas não deixar uma prova sem PDF. Por isso as migrações do catálogo e das questões de uma pasta vão juntas.
- Tópicos e padrões de cada questão são listas, sem chave estrangeira: quem confere que existem é o script.
- Nenhum nome de pessoa: o script ignora professor, transcrição, revisão e materiais de professor dos `dados.json`.

**Migrações:** `20261221181701_create_fuja_questions` (tabelas e políticas), `20261222001312_seed_fuja_questions_calculo_2` (Cálculo II, P2 e P3) e `20261222003601_add_fuja_taxonomy_mock_duration` (duração sugerida do simulado; preenche Cálculo II P2 com 120). As outras 20 pastas com `dados.json` entraram em 2026-12-23, uma migração por pasta: `20261223171149_seed_fuja_questions_materiais_p3` até `20261223174044_seed_fuja_questions_sistemas_digitais_2_p3`, geradas por `node scripts/fujas/questoes.mjs <pasta> <matéria>/<prova>`. Com elas, são 22 provas de matéria, 76 provas aplicadas e 493 questões. Cálculo IV P2 e Estatística P2 não têm `dados.json`, então não têm Raio-X.

## Catálogo do Fuja

**O que é:** a lista do que existe no Fuja, por matéria e prova (P2 e P3): provas por ano, blocos por assunto, questões avulsas e guias, cada um com o caminho do PDF no bucket `fujas`. A tela do Fuja lê daqui; por isso material novo não exige atualizar o app.

**Por onde passa:**

1. Quem mantém o Fuja põe o PDF na pasta do material e no Storage, roda [scripts/fujas/catalogo.mjs](../scripts/fujas/catalogo.mjs) e aplica o SQL gerado como migração ([passo a passo](fujas.md#material-novo-passo-a-passo)).
2. Site e app leem as duas tabelas numa busca só ([src/lib/fujas.ts](../src/lib/fujas.ts)) e guardam uma cópia no aparelho. A lista abre sem internet; o PDF, não.
3. O endereço do PDF é montado a partir do caminho: `https://pltakuckkespejbqgviw.supabase.co/storage/v1/object/public/fujas/<path>`. Ele só é baixado quando a pessoa toca no link.
4. No build do site, a mesma busca gera um HTML por matéria, com título e descrição ([src/app/fujas/[subject]/index.tsx](../src/app/fujas/[subject]/index.tsx)).

**Tabelas:**

| Tabela | O que guarda | Quem lê | Quem escreve |
|---|---|---|---|
| `public.fuja_subjects` | Matéria: `slug` (o endereço, `/fujas/calculo-2`), nome, código, semestre, engenharias (`area`) e ordem | Qualquer pessoa | Só migrações |
| `public.fuja_files` | Um PDF por linha: `path` no bucket, matéria, prova (`p2`/`p3`), tipo (`exam`, `block`, `mock`, `guide`), título, versão (`statement` = enunciado, `solution` = resolução, vazia no guia), ressalva, tamanho em bytes e ordem | Qualquer pessoa | Só migrações |

O banco recusa um `path` que não comece por `<matéria>/<prova>/` e não termine em `.pdf`, e uma versão vazia fora dos guias.

**Como conferir** que catálogo e Storage batem (tudo deve dar zero, menos as contagens):

```sql
select
  (select count(*) from public.fuja_subjects) as materias,
  (select count(*) from public.fuja_files) as pdfs_no_catalogo,
  (select count(*) from public.fuja_files f where not exists
    (select 1 from storage.objects o where o.bucket_id = 'fujas' and o.name = f.path)) as catalogo_sem_pdf,
  (select count(*) from storage.objects o where o.bucket_id = 'fujas' and not exists
    (select 1 from public.fuja_files f where f.path = o.name)) as pdf_fora_do_catalogo,
  (select count(*) from public.fuja_files f join storage.objects o
    on o.bucket_id = 'fujas' and o.name = f.path
    where (o.metadata->>'size')::bigint <> f.size_bytes) as tamanho_diferente;
```

Em 2026-12-20: 16 matérias, 336 PDFs, e zero nas três conferências.

**Frágil ou pendente:**

- Nada liga o catálogo ao Storage automaticamente. PDF enviado sem rodar o script não aparece; PDF apagado do Storage continua na lista e dá erro ao abrir. A consulta acima mostra os dois casos ([pontos de falha](pontos-de-falha.md#catálogo-do-fuja)).
- Um PDF trocado por outro com o mesmo nome muda de tamanho: rode o script de novo para a tela mostrar o tamanho certo.
- Os nomes dos blocos e as ressalvas das provas vêm dos `dados.json`, que só existem na pasta local do material (menos os do piloto). Sem essa pasta não dá para gerar o catálogo, e o script para com erro se faltar um `dados.json` ([por quê](fujas.md#de-onde-vem-o-catálogo)). O SQL gerado fica no repositório, nas migrações.
- Nome, semestre e engenharias de cada matéria vêm do site antigo e não foram conferidos (a tela mostra `[A CONFERIR]`). Mudar um deles é mudar a lista `SUBJECTS` do script e escrever uma migração com o `update`.
- Matéria que perde todos os PDFs some da tela, mas a linha dela fica em `fuja_subjects` até alguém apagá-la numa migração.

**Migrações:** `20261220230019_create_fuja_catalog` (tabelas e políticas), `20261220230736_seed_fuja_catalog` (as 16 matérias e os 336 PDFs) e `20261221020414_add_fuja_subject_area` (coluna `area`).


## Circulares

**O que é:** a tela **Circulares** (`/guide/buses`): as linhas de ônibus que entram na Cidade Universitária, com trajeto, paradas, horário e intervalo, num mapa que vai do campus ao Metrô Butantã, e a posição ao vivo dos ônibus quando a SPTrans responde.

**De onde vem:**

- Trajeto e paradas: do [GTFS da SPTrans](https://www.sptrans.com.br/desenvolvedores/) (dados abertos, o mesmo arquivo espelhado sem cadastro pelo [Mobility Database](https://files.mobilitydatabase.org/mdb-8/latest.zip)). O script [scripts/circulares/gtfs.mjs](../scripts/circulares/gtfs.mjs) baixa o arquivo, recorta cada trajeto no retângulo do mapa e gera o SQL. Nenhuma busca automática: a SPTrans muda linhas e horários poucas vezes por semestre.
- Textos (nome, dias, horário, intervalo, resumo): escritos à mão. Horário e intervalo das linhas de segunda a sexta vêm do GTFS (o script imprime os valores para conferir); nas 8012 e 8022, o GTFS diz "todos os dias, 1h às 4h, de hora em hora", e a tabela usa isso com `[A CONFERIR]`, porque o site antigo dizia fins de semana e feriados, quase o dia todo. Nas 177H e 702U, o GTFS só traz o calendário de segunda a sexta.
- Posição ao vivo: da [API Olho Vivo](https://www.sptrans.com.br/desenvolvedores/api-do-olho-vivo-guia-de-referencia/) da SPTrans, consultada na hora pela Edge Function `bus-positions`. Ela não guarda nada.
- O desenho do campus (prédios, ruas, água) não está no banco: vai junto com o app, em `src/data/campus-map.json` (ver [pontos de falha](pontos-de-falha.md#mapa-do-campus-openstreetmap)). O arquivo é uma base de dados derivada do OpenStreetMap e segue a licença [ODbL](https://opendatacommons.org/licenses/odbl/1-0/): quem reaproveitar o arquivo precisa manter o crédito e a mesma licença.

**Por onde passa:**

1. `public.bus_lines` tem uma linha por linha de ônibus. Site e app leem a tabela inteira ([src/lib/buses.ts](../src/lib/buses.ts)) e guardam uma cópia no aparelho: sem internet, a tela mostra a cópia.
2. Com a tela aberta e visível, o app chama a função `bus-positions` a cada 20 s ([src/hooks/use-bus-positions.ts](../src/hooks/use-bus-positions.ts)); depois de 3 falhas seguidas, a cada 60 s. Ao trocar de tela, de aba ou pôr o app no fundo, para.
3. A função entra no Olho Vivo com o segredo `SPTRANS_TOKEN`, pede a posição das 9 linhas e devolve `{ ok: true, fetchedAt, lines: { "8084-10": [{ lat, lon, accessible, reportedAt, direction }] } }`. Ela guarda a resposta em memória por 15 s (uma falha da SPTrans, por 60 s, para não refazer o login a cada pedido), e pedidos que chegam enquanto uma consulta está em andamento esperam essa mesma consulta. Esse cache vale por instância da função: o Supabase pode rodar várias instâncias ao mesmo tempo, e cada uma começa vazia e consulta a SPTrans por conta própria.
4. Sem o segredo, com a chave recusada ou com a SPTrans fora do ar, a função responde `{ ok: false, motivo }` (`sem-chave`, `chave-recusada`, `sptrans-<status>`, `sptrans-indisponivel`). O app trata do mesmo jeito uma falha de rede e posições com mais de 3 minutos. A tela avisa numa frase que a posição ao vivo não está funcionando; o resto continua.

**Tabela `public.bus_lines`:**

| Coluna | O que guarda |
|---|---|
| `id` | Letreiro e tipo, como no GTFS e no Olho Vivo: `8084-10` |
| `name`, `summary` | Nome da linha e por onde ela passa no campus |
| `line_group`, `position` | Grupo na tela (`weekday`, `weekend`, `other`) e ordem dentro dele |
| `days`, `hours`, `frequency` | Quando roda, horário e intervalo durante o dia, em texto |
| `directions` | Um item por sentido: `{ headsign, segments, stops }`, só no trecho dentro do mapa. Gerado pelo script |
| `gtfs_generated_on`, `gtfs_valid_until` | Quando o trajeto foi gerado e até quando vale o GTFS de onde veio |

**Quem pode o quê:** qualquer pessoa lê `bus_lines` e chama a função. Pela API ninguém escreve: linhas e textos entram por migração. A função não recebe nem devolve dado de quem usa, e a tela não pede a localização de ninguém. A posição de um ônibus não é dado pessoal.

**Segredo `SPTRANS_TOKEN`:** a chave da API Olho Vivo. Fica só nos segredos das Edge Functions do Supabase (*Edge Functions > Secrets*), nunca no app nem no git. Para obter: crie uma conta na [área de desenvolvedores da SPTrans](https://www.sptrans.com.br/desenvolvedores/), entre, abra *Meus aplicativos* e crie um aplicativo; o token aparece na lista. Use uma conta institucional do Grêmio e anote-a na tabela "Serviços e acessos" do [README](../README.md#serviços-e-acessos).

**Como atualizar os trajetos** (no começo de cada semestre, ou quando a SPTrans mudar uma linha):

```sh
node scripts/circulares/gtfs.mjs > trajetos.sql
```

O terminal mostra, para cada linha, o horário e o intervalo segundo o GTFS e quantas paradas cada sentido tem. Compare com os textos da tabela; se mudaram, acrescente os `update` dos textos ao SQL. Depois, o SQL vira uma migração nova, aplicada no projeto. Linha nova entra em três lugares: uma linha em `bus_lines` (migração), a lista `LINES` do script e a lista `LINES` da função.

**Como conferir:**

```sql
-- Linhas, sentidos, paradas e validade do GTFS
select id, line_group, jsonb_array_length(directions) as sentidos,
  (select sum(jsonb_array_length(d->'stops')) from jsonb_array_elements(directions) d) as paradas,
  gtfs_generated_on, gtfs_valid_until
from public.bus_lines order by line_group, position;
```

```sh
# Sem o segredo, a resposta é {"ok":false,"motivo":"sem-chave"}
curl -s https://pltakuckkespejbqgviw.supabase.co/functions/v1/bus-positions
```

Os registros da função ficam no painel, em *Edge Functions > bus-positions > Logs*.

**Frágil ou pendente:**

- O segredo `SPTRANS_TOKEN` ainda não existe: até alguém criá-lo, a tela sempre avisa que a posição ao vivo não está funcionando.
- O GTFS de dezembro de 2026 vale até 1º/7/2027. Nada avisa quando ele vence; a tela mostra a data de validade embaixo da lista.
- A lista de linhas está em três lugares (tabela, script e função).
- A função não foi testada com a chave de verdade: o formato das respostas do Olho Vivo é o do site antigo, que funcionava.
- Chamada sem limite por pessoa: o cache segura o número de pedidos à SPTrans (por instância da função), mas não o número de chamadas à função.

**Migrações:** `20261221154051_create_bus_lines` (tabela, política e textos) `20261221154417_seed_bus_lines_directions` (trajetos e paradas, gerados pelo script) e `20261221182415_bus_lines_weekend_from_gtfs` (dias e horário das 8012 e 8022 como o GTFS traz). Função: [supabase/functions/bus-positions/index.ts](../supabase/functions/bus-positions/index.ts), publicada com verificação de JWT desligada (a chave publicável não é um JWT e os dados são públicos).

## Grupos de extensão

**O que é:** a lista dos grupos de extensão e coletivos da Poli, com área, o que cada um faz e os links (site, Instagram, YouTube). Aparece na tela **Grupos de extensão e coletivos** (`/guide/extension-groups`), ligada à página `extensao` do guia, que tem o texto sobre extensão e a Feira de Extensão.

**De onde vem:** do site antigo (`assets/js/dados/extensoes.js`), que conferiu os grupos em outubro de 2026 na lista de grupos credenciados da Poli, nos sites dos grupos e no Jornal da USP. A tela mostra `[A CONFERIR]`. As logos não vieram (direitos e identidade visual em aberto).

**Por onde passa:** `public.extension_groups`, uma linha por grupo. Site e app leem a tabela inteira ([src/lib/extension-groups.ts](../src/lib/extension-groups.ts)), agrupam por área (na ordem do site antigo, `areaOrder`; os grupos de cada área em ordem alfabética) e guardam uma cópia no aparelho.

| Coluna | O que guarda |
|---|---|
| `slug` | Identificador estável do grupo (`baja`). Com o login, é ele que a tabela de papéis por entidade vai referenciar |
| `name`, `summary` | Nome e o que o grupo faz, em uma ou duas frases |
| `area` | Uma das seis áreas (o banco recusa outra) |
| `site_url`, `instagram_url`, `youtube_url` | Links públicos, só `https://` |
| `updated_at` | Quando a linha foi criada; com a edição pelos grupos, passa a marcar a última edição |

**Quem pode o quê:** qualquer pessoa lê. Pela API ninguém escreve: grupos novos e correções entram por migração. Depois do login, cada grupo edita a própria linha (descrição e links) e o Grêmio cuida da área e de incluir ou tirar grupos ([decisão 0004](decisoes/0004-modelo-de-acesso.md)). Nenhuma coluna guarda dado de pessoa.

**Como conferir:**

```sql
select area, count(*) from public.extension_groups group by area order by area;
```

**Frágil ou pendente:** links de Instagram e sites mudam sem aviso; ninguém confere se continuam no ar. A lista de áreas está na restrição da tabela: área nova pede migração.

**Migração:** `20261221184433_create_extension_groups` (tabela, política e 33 grupos) e `20261225050024_remove_politecnicas_group` (sai o coletivo Politécnicas (R)existem, que não existe mais; ficam 32). Os logos são arquivos do app (`assets/images/groups/`), ligados pelo `slug` em `src/art/group-logos.ts`: grupo novo sem logo aparece com o azulejo. São vetores; a origem e a fidelidade de cada um estão em [logos-dos-grupos.md](logos-dos-grupos.md).

## Projetos e parcerias

**O que é:** os projetos do Grêmio com grupos de extensão e as parcerias com empresas, com início, término previsto, objetivo, situação e as atualizações do andamento. Tela **Projetos com grupos e empresas** (`/union/projects`).

**Por onde passa:** `public.projects` (um projeto por linha) e `public.project_updates` (as atualizações de cada um). Site e app leem as duas numa busca ([src/lib/projects.ts](../src/lib/projects.ts)) e guardam uma cópia no aparelho. O "quanto do prazo já passou" é calculado no aparelho.

| Tabela | O que guarda |
|---|---|
| `public.projects` | `partner_kind` (`extension_group` ou `company`), `partner_name` (o nome da organização, nunca de uma pessoa), `title`, `description`, `starts_on`, `expected_end_on`, `status` (`planned`, `in_progress`, `done`) |
| `public.project_updates` | `project_id`, `posted_on` e o texto da atualização. Apagar um projeto apaga as atualizações |

**Quem pode o quê:** qualquer pessoa lê. Pela API ninguém escreve. As tabelas começam vazias: nenhum projeto foi inventado, e a tela diz que nada foi publicado. Depois do login, quem escreve é a diretoria do Grêmio.

**Migração:** `20261221184514_create_projects`.

## Transparência

**O que é:** as receitas e despesas do Grêmio, uma por linha. A tela **Transparência** (`/union/transparency`) mostra o saldo, o mês a mês e o extrato.

**Por onde passa:** `public.ledger_entries`. Site e app leem a tabela inteira ([src/lib/ledger.ts](../src/lib/ledger.ts)) e guardam uma cópia no aparelho. Saldo, totais e mês a mês são calculados no aparelho, em centavos inteiros; o banco não guarda totais.

| Coluna | O que guarda |
|---|---|
| `occurred_on` | Dia do lançamento |
| `kind` | `income` (receita) ou `expense` (despesa) |
| `amount` | Valor positivo, com centavos |
| `category` | Uma da lista fixa (Eventos, Serviços, Loja, Projetos, Patrocínio, Doações, Estrutura e manutenção, Pessoal, Taxas e impostos, Dívida, Outros) |
| `description` | O que foi, em até 200 caracteres. **Nunca o nome de uma pessoa física** |

**Quem pode o quê:** qualquer pessoa lê. Pela API ninguém escreve. A tabela começa vazia. Depois do login, quem lança é a diretoria do Grêmio; quem lançou cada linha vai para um registro interno (schema `private`), não para uma coluna pública.

**Frágil ou pendente:** falta definir a data de início das contas e o saldo que o Grêmio tinha nesse dia (a tela mostra `[A PREENCHER]`); sem isso, o saldo é só a soma do que foi publicado. Comprovantes ficaram de fora, porque podem ter CPF e endereço. A venda da loja não entra aqui por enquanto (depende do login e da loja).

**Migração:** `20261221184516_create_ledger_entries`.

## Mapa de problemas

**O que é:** os problemas do campus (bebedouro, banheiro, iluminação, limpeza, estrutura, ar, Wi-Fi, acessibilidade, segurança) num mapa, com a situação e quantas pessoas também viram. Tela **Mapa de problemas** (`/guide/problems`), com o mapa do campus ([campus-map.tsx](../src/components/campus-map.tsx)).

**Só leitura por enquanto:** ninguém registra nem apoia. Se o registro continua anônimo (como no site antigo, que guardava o IP embaralhado) ou passa a exigir login ainda vai ser decidido. Por isso a tabela não tem coluna de IP, de código da conexão, de autor nem de foto.

**Por onde passa:** `public.campus_problems`. Site e app leem as colunas públicas ([src/lib/problems.ts](../src/lib/problems.ts)) e guardam uma cópia no aparelho.

| Coluna | O que guarda |
|---|---|
| `category` | Uma das dez categorias (os nomes em português estão em `src/lib/problems.ts`) |
| `body` | O texto do problema, de 3 a 500 caracteres |
| `lat`, `lon` | O lugar, dentro do retângulo do mapa do campus |
| `status` | `open`, `forwarded` (levado à diretoria), `resolved` ou `discarded` |
| `supports` | Quantas pessoas disseram "eu também vi isso" |
| `created_at` | Quando foi registrado |

**Quem pode o quê:** a leitura pública é **por coluna**: `anon` e `authenticated` só têm permissão de ler as colunas acima, e uma coluna nova nasce sem leitura pública. A política esconde os registros `discarded`. Pela API ninguém escreve. A tabela começa vazia.

**Migração:** `20261221184519_create_campus_problems`.

## Início

**O que é:** o que muda durante o dia. Na área do aluno (`/guide`), os bandejões abertos agora e as próximas datas; no Início, os avisos que ainda valem e o letreiro, que junta os três.

**Por onde passa:**

- **Bandejões agora:** uma busca em `restaurants` com `restaurant_hours` e o cardápio de hoje em `menus` ([src/lib/restaurants-now.ts](../src/lib/restaurants-now.ts)). O aparelho decide, com a hora de São Paulo, quem está aberto e qual refeição vem a seguir. Almoço e jantar só contam como abertos se a USP publicou o cardápio deles para hoje e não os marcou como fechados (`menus.is_closed`); sem cardápio, a tela diz "Sem cardápio publicado hoje". O café da manhã, que não tem cardápio, segue o almoço do mesmo dia. Restaurante sem horário cadastrado aparece como "Horário não cadastrado". Na virada do dia, a seção busca de novo o cardápio.
- **Próximas datas:** as mesmas datas da [Agenda](#agenda).
- **Avisos:** `public.notices` ([src/lib/notices.ts](../src/lib/notices.ts)). A tela esconde os vencidos.

| Tabela | O que guarda | Quem escreve |
|---|---|---|
| `public.restaurant_hours` | Horário de cada bandejão em dias letivos: restaurante, dia da semana (0 = domingo), refeição (`breakfast`, `lunch`, `dinner`), abre e fecha. Vem do site antigo, a conferir | Só migrações |
| `public.notices` | `title`, `body`, `link_url` (`https://` ou uma página do site) e `valid_until` (último dia; vazio = até alguém apagar). Começa vazia | Ninguém pela API; depois do login, a diretoria |

Qualquer pessoa lê as duas.

**Frágil ou pendente:** os horários também estão em texto na página Bandejões do guia; mudou um, mude o outro. Se a USP publicar o cardápio de um dia em que o bandejão não abre, sem marcá-lo como fechado, a tela mostra o bandejão aberto.

**Migrações:** `20261221184521_create_notices` e `20261221184523_create_restaurant_hours`.

## Atlética

**O que é:** os jogos da Poli, com adversário, placar e onde assistir. Tela **Atlética** (`/guide/sports`): o próximo jogo no placar, os seguintes e os resultados.

**Por onde passa:** `public.matches`, lida por [src/lib/matches.ts](../src/lib/matches.ts), com cópia no aparelho. O aparelho separa o que vem do que passou, com a hora de São Paulo.

| Tabela | O que guarda | Quem escreve |
|---|---|---|
| `public.matches` | `sport`, `competition`, `opponent`, `starts_at`, `venue`, os dois placares (os dois ou nenhum) e `stream_url`. Começa vazia. Nada de nome de atleta | Ninguém pela API; depois do login, a Atlética e os times |

Qualquer pessoa lê.

**Frágil ou pendente:** a tabela **ainda não está no banco de produção**: aplique `20261224120000_create_matches` antes de publicar esta parte. Sem ela, a tela avisa que não carregou. As modalidades da página estão no código e vêm do site antigo, a conferir.

## Vagas de estágio

**O que é:** o mural de vagas das empresas parceiras, em **Parcerias** (`/union/partners`).

**Por onde passa:** `public.internships`, lida por [src/lib/internships.ts](../src/lib/internships.ts), com cópia no aparelho. O aparelho esconde a vaga depois do último dia de inscrição. A inscrição é no site da empresa: o Grêmio não recebe currículo nem dado de aluno.

| Tabela | O que guarda | Quem escreve |
|---|---|---|
| `public.internships` | `company`, `title`, `description`, `courses` (vazio = qualquer um), `place`, `apply_url` (só `https://`) e `closes_on`. Começa vazia | Ninguém pela API; depois do login, a diretoria |

Qualquer pessoa lê.

**Frágil ou pendente:** também **falta aplicar em produção** (`20261224120100_create_internships`). Ninguém confere se o link da vaga continua no ar.

## Funcionalidades

**O que é:** a lista do que o site deve ter e em que pé está cada parte (`/guide/features`). Vem de `public.features`: `status` (`ready`, `partial`, `login`, `review`) e `href`, a página dela. Já está em produção (`20261224184434_add_feature_status`). O PR que muda uma funcionalidade muda a linha dela, por migração.

## Demandas

**O que é:** o formulário que monta um e-mail para o Grêmio (proposta, demanda ou denúncia, com assunto, título e texto) e abre o app de e-mail de quem escreve (`mailto:`). Tela **Demandas** (`/guide/demands`); a lógica está em [src/lib/demands.ts](../src/lib/demands.ts).

**Não usa o backend:** o site não envia nem guarda nada. A mensagem sai do e-mail da pessoa, e a tela avisa que por isso não é anônima. O e-mail do Grêmio ainda não foi definido (`demandsEmail` em `src/lib/demands.ts`): enquanto for `null`, a tela mostra `[A PREENCHER]` e o botão copia a mensagem pronta, em vez de abrir o e-mail.

## Disciplinas

**O que é:** a tela **Disciplinas** (`/guide/disciplines`): a busca de disciplinas da Poli, as do 1º semestre de cada curso e a ficha de cada uma (`/guide/disciplines/<sigla>`), com créditos, do que trata, objetivos, programa, avaliação, recuperação e bibliografia. A matéria do Fuja leva à ficha pelo código.

**De onde vem:** do [JupiterWeb](https://uspdigital.usp.br/jupiterweb/), pelas mesmas chamadas que as páginas públicas dele fazem, sem login nem chave. São três:

- `jupDisciplinaLista?letra=A-Z&tipo=D&codcg=3`: a lista em HTML das disciplinas ativas da Poli (sigla e nome, umas 1.640).
- `ControlePublicoDWR`, consultas `pubListarCursoEntrada` (os 11 cursos de entrada da Poli) e `pubGradeCurricular` (a grade de cada um, com o semestre ideal, o tipo e os créditos).
- `ControlePublicoDWR`, consulta `pubObterDisciplina`: a ficha de uma disciplina, na versão vigente.

O formato dos pedidos ao `ControlePublicoDWR` (endereço, métodos, nomes das consultas e dos parâmetros) segue o que o projeto [usp-mcp](https://github.com/CaioCastro1/mcp-usp) mapeou. Só o leitor das respostas (`private.dwr_to_jsonb`) foi escrito do zero neste projeto, no mesmo estilo do leitor do cardápio.

**Por onde passa:**

1. A cada 15 minutos (aos 2, 17, 32 e 47, em UTC), o pg_cron roda `private.sync_disciplines()`, com `statement_timeout` de 5 minutos. Ela faz **uma** etapa por rodada, a primeira que estiver vencida e não foi tentada há pouco (pelo registro em `private.discipline_sync_log`):
   - **grades**, uma vez por mês: os cursos e a grade de cada um (12 pedidos, com 1,5 s entre eles). Disciplinas de outras unidades (MAT, Física, Química) entram no catálogo por aqui. Depois de uma tentativa, certa ou errada, 6 horas sem tentar de novo. Um curso com grade vazia ou ilegível fica com a grade anterior e aparece no registro; a etapa só falha se nenhum curso der certo ou se a rede cair;
   - **catálogo**, uma vez por semana: a lista da Poli (1 pedido, uma página de 1,4 MB). Depois de uma tentativa, 24 horas sem tentar de novo;
   - **fichas**: até 5 fichas vencidas, com 1,5 s entre os pedidos. Uma ficha vale 120 dias (um semestre). Primeiro as do 1º semestre dos cursos, depois as das grades, depois o resto. Depois de uma falha de rede, 1 hora sem tentar. A primeira carga do catálogo inteiro leva uns 4 dias; depois, umas 14 fichas por dia.
   Quando nada venceu, a rodada termina sem pedir nada à USP. Cada pedido ao `ControlePublicoDWR` espera no máximo 20 s; o catálogo, 120 s.
2. As respostas viram linhas em `public.disciplines`, `public.courses` e `public.course_disciplines`. Cada etapa, certa ou errada, fica em `private.discipline_sync_log` por 30 dias.
3. Site e app leem o catálogo inteiro (sigla, nome e créditos, em 2 pedidos de até 1.000 linhas) e o 1º semestre de cada curso ([src/lib/disciplines.ts](../src/lib/disciplines.ts)), e guardam uma cópia no aparelho. A busca roda no aparelho, sobre essa cópia ([src/lib/discipline-search.ts](../src/lib/discipline-search.ts)), e funciona sem internet.
4. A ficha vem uma a uma, quando alguém abre, num pedido só junto com os cursos que a têm no 1º semestre, e também fica guardada no aparelho. A tela da ficha não baixa o catálogo: se a ficha não chegar (sem internet e nunca aberta), usa a cópia que a busca guardou, se houver.
5. No build do site, cada disciplina que está na grade de algum curso ganha um HTML com título e descrição. A descrição só cita as partes da ficha que existem. As outras disciplinas do catálogo abrem pela busca, sem HTML próprio.

**Tabelas:**

| Tabela | O que guarda | Quem lê | Quem escreve |
|---|---|---|---|
| `public.disciplines` | Sigla, nome, créditos-aula e créditos-trabalho, os campos da ficha (`summary`, `objectives`, `program`, `evaluation`, `criteria`, `recovery`, `bibliography`), `listed_at` (última vez no catálogo da Poli) e `checked_at` (última busca da ficha; preenchido com a ficha vazia quer dizer que o JupiterWeb não a tem) | Qualquer pessoa | Só a função de busca |
| `public.courses` | Os cursos de entrada da Poli como o JupiterWeb os chama; o `id` é `<código do curso>-<habilitação>` (`3023-3000` é a Civil) | Qualquer pessoa | Só a função de busca |
| `public.course_disciplines` | A grade pública de cada curso: disciplina, semestre ideal e tipo (`required`, `elective`, `free`) | Qualquer pessoa | Só a função de busca |
| `private.discipline_sync_log` | Resultado de cada etapa | Ninguém pela API | Só a função de busca |

**Dados pessoais:** a ficha do JupiterWeb não traz o nome do professor responsável nessas consultas, e a função só guarda os campos acima. Mas o texto da ficha é escrito pelos departamentos e às vezes cita um docente (a bibliografia de PCS3878 tem "Apostila do Prof." seguido do nome). Por isso `private.redact_people` troca por "docente" todo nome que venha depois de um título (`Prof.`, `Profa.`, `Profª`, `Professor(a)`, `Dr.`, `Dra.`) ou de `Docente:` e `Responsável:`, em todos os campos da ficha, antes de gravar. É um filtro estreito: nome sem título passa. Os autores dos livros da bibliografia ficam, como o JupiterWeb publica; se devem ficar é uma pergunta em aberto para a gestão.

**Como conferir:**

```sql
-- O que já chegou
select count(*) filter (where checked_at is not null) as fichas, count(*) as disciplinas,
  (select count(*) from public.courses) as cursos from public.disciplines;
-- As últimas etapas
select ran_at, step, target, ok, detail from private.discipline_sync_log order by id desc limit 10;
-- Buscar agora, sem esperar o agendador (uma etapa por chamada)
select private.sync_disciplines();
-- Título seguido de nome em qualquer campo da ficha. Deve voltar só trechos sem nome de pessoa
-- ("docente", ou "o professor. O professor deverá...", que a busca também pega).
with fichas as (
  select code, concat_ws(' ', summary, objectives, program, evaluation, criteria, recovery, bibliography) as text
  from public.disciplines)
select code, substring(text from '.{0,40}(?:\m(?:[Pp]rof(?:essora?|essor\(a\)|a|ª)?|Dra?)\.?\s+[A-ZÀ-Þ]|[Dd]ocentes?\s*:|[Rr]espons[áa]ve(?:l|is)[^:]{0,6}:).{0,40}')
from fichas
where text ~ '\m([Pp]rof(essora?|essor\(a\)|a|ª)?|Dra?)\.?\s+[A-ZÀ-Þ]|[Dd]ocentes?\s*:|[Rr]espons[áa]ve(l|is)[^:]{0,6}:';
```

**Frágil ou pendente:**

- As três chamadas imitam páginas públicas do JupiterWeb, sem documentação. Se a USP mudar alguma, a etapa falha, o registro mostra o erro e o que já foi buscado continua no ar ([pontos de falha](pontos-de-falha.md#jupiterweb-disciplinas)).
- Disciplina desativada continua no catálogo e na busca: `listed_at` para de avançar, mas nada a tira da tabela.
- "Onde é dada" sai da sigla (o departamento ou a unidade), numa lista em `src/lib/disciplines.ts` que veio do site antigo, com `[A CONFERIR]` na tela. Não diz a sala: algumas turmas têm aula em outro prédio.
- As fichas são as da versão vigente. O histórico das ementas e a análise semestral, que o site antigo fazia para a gestão, ficam para depois do login.
- Cada ficha com HTML próprio ocupa uns 24 KB no site publicado. Só as disciplinas das grades ganham HTML; uma disciplina que sai da grade perde a página própria no build seguinte, mas continua na busca.
- O filtro de nomes só pega nome depois de título. Um docente citado sem título ("conforme Fulano de Tal") passa; a conferência acima não acha esse caso.

**Migrações:** `20261222001311_create_disciplines` (tabelas, funções e o agendamento `sync-disciplines`) e `*_disciplines_waits_and_redaction` (esperas entre tentativas, grade de um curso que falha não derruba a etapa, filtro de nomes, 20 s por pedido e `statement_timeout` de 5 minutos no agendamento).

## Salas e grade

**O que é:** os dados da tela [Salas e grade](../src/app/guide/rooms.tsx): as salas da Poli e o que o USPolis registra nelas nos próximos 14 dias (para "salas livres agora"), a sala de cada aula semanal e as turmas do semestre, com horários, vagas, o vínculo entre teórica e prática e o primeiro e o último dia de aula (para "Onde é a minha aula", o montador de grade e o `.ics`). A "Minha grade" não passa pelo servidor: fica só no aparelho.

**Situação:** as migrações `20261223000951_create_rooms.sql` e `20261223001105_schedule_rooms_sync.sql` e a Edge Function `sync-class-sections` estão em produção desde 22/12/2026. A fila de disciplinas vem de `public.disciplines` (migração `20261222001311_create_disciplines`), que precisa ser aplicada antes num banco novo.

**De onde vem:**

- **USPolis** ([uspolis.com.br](https://www.uspolis.com.br/public/allocations)), o sistema de alocação de salas da Poli: `GET /api/classrooms/full/` e `GET /api/allocations/events?start=...&end=...`, sem login. Ele depende de alguém registrar cada aula, prova, reunião e evento.
- **JupiterWeb**: a página pública `obterTurma?sgldis=...` (turmas de uma disciplina), sem login. A ideia de lê-la vem do [MatrUSP](https://github.com/matrusp/matrusp). A lista de disciplinas e o nome de cada uma vêm de `public.disciplines`, que a frente Disciplinas mantém.

**Por onde passa:**

1. **USPolis, de hora em hora das 6h às 23h:** o pg_cron roda `private.sync_rooms()`, que pede as salas e as ocupações de hoje a 13 dias depois, pela extensão `http` (o mesmo caminho do cardápio), com 25 s de limite por pedido. A função tem uma trava própria: no máximo uma consulta a cada 55 minutos, mesmo chamada à mão e mesmo se a anterior falhou.
2. `private.save_rooms()` troca, numa transação, `public.rooms`, `public.room_occupations` e `public.class_rooms`. Salas de teste e salas de outros prédios sem uso pela Poli ficam de fora. Cada busca vai para `private.room_sync_log`; num erro, o registro diz só a forma da resposta (o tipo e as chaves), sem copiar o conteúdo.
3. **JupiterWeb, de 10 em 10 minutos das 3h às 5h50:** o pg_cron chama `private.request_class_sections_sync()`, que faz um POST na Edge Function [`sync-class-sections`](../supabase/functions/sync-class-sections/index.ts). Ela responde na hora e trabalha em segundo plano:
   - pede ao banco até 15 disciplinas (`private.claim_class_section_batch`). A fila é `public.disciplines` mais as disciplinas de `public.class_rooms`; primeiro as nunca lidas, depois as vencidas (3 dias para as que têm turma ou sala, 14 para as sem oferecimento). O banco só entrega disciplinas entre 3h e 6h de São Paulo, uma rodada por vez e no máximo uma a cada 8 minutos;
   - lê uma página por vez, com pausa de 1,5 s e 25 s de limite ([parse.ts](../supabase/functions/sync-class-sections/parse.ts)), e grava em `public.class_sections` (`private.save_class_sections`). A disciplina só conta como lida depois de lida (`private.class_section_checks`);
   - uma página com erro adia a disciplina para a noite seguinte (`private.defer_class_section_subject`). Recusa (403, 429), erro do servidor (5xx) ou demora encerram a rodada, e as disciplinas que não chegaram a ser lidas continuam na fila como estavam;
   - a rodada fica em `private.class_section_sync_log`: aberta com `ok` vazio, fechada com o resumo.

   Com cerca de 1.700 disciplinas na fila (dezembro de 2026) e umas 270 páginas por noite, a primeira volta leva cerca de uma semana.
4. Site e app leem as tabelas e os nomes de `public.disciplines` ([src/lib/rooms.ts](../src/lib/rooms.ts)), as ocupações de hoje e dos seis dias seguintes e as obrigatórias de cada curso (`public.course_disciplines`), e guardam uma cópia no aparelho. Salas livres, junção das turmas com as salas, busca, `.ics` e link da grade são montados no aparelho ([src/lib/timetable.ts](../src/lib/timetable.ts)); o montador, em [src/lib/schedule-builder.ts](../src/lib/schedule-builder.ts).

**Tabelas:**

| Tabela | O que guarda | Quem lê | Quem escreve |
|---|---|---|---|
| `public.rooms` | Prédio, nome, lugares, andar e acessibilidade de cada sala (o id é o do USPolis) | Qualquer pessoa | Só `private.save_rooms` |
| `public.room_occupations` | Ocupações de hoje a 13 dias, em minutos do dia: tipo (aula, prova, reunião, evento) e, em aulas e provas, o código da disciplina e da turma | Qualquer pessoa | Só `private.save_rooms` |
| `public.class_rooms` | A sala de cada aula semanal de cada turma (vazia se ainda não alocada) e o nome da disciplina no USPolis | Qualquer pessoa | Só `private.save_rooms` |
| `public.class_sections` | Turmas: tipo, teórica vinculada, horários, vagas, matriculados, vagas por grupo, início e fim (sem o nome da disciplina, que está em `public.disciplines`) | Qualquer pessoa | Só a Edge Function, por `private.save_class_sections` |
| `public.source_checks` | Última busca certa no USPolis e no JupiterWeb | Qualquer pessoa | Só as buscas |
| `private.room_sync_log`, `private.class_section_sync_log` | Resultado de cada busca, 30 dias | Ninguém pela API | Só as buscas |
| `private.class_section_checks` | Quando cada disciplina foi lida no JupiterWeb | Ninguém pela API | Só as buscas |

**Dados pessoais:** o USPolis e o JupiterWeb publicam o nome de professores e de quem reservou cada sala, e o título de reuniões ("Reunião Prof. ..."). **Nada disso é guardado**: de reuniões e eventos fica só o tipo; de aulas e provas, os códigos. A leitura do JupiterWeb pula a coluna de professores, e os registros de erro não copiam trechos das respostas. Para passar a mostrar professores (decisão do Grêmio, ver [lgpd.md](lgpd.md), regra 10): leia a 4ª célula das linhas de horário em `parseSections`, acrescente `professors text[]` em `public.class_sections` e em `private.save_class_sections`, e mostre em `SectionInfo` ([section-info.tsx](../src/components/rooms/section-info.tsx)).

**Quem pode o quê:** qualquer pessoa lê. Pela API ninguém escreve. A Edge Function é pública (sem JWT), mas chamá-la a mais não consulta mais o JupiterWeb: fora da janela das 3h às 6h, com uma rodada em andamento ou logo depois de outra, o banco não entrega disciplina nenhuma. A "Minha grade" (`rooms:my-timetable`) e o curso escolhido no montador (`rooms:student`) ficam no aparelho de cada um, e o link de compartilhar leva a grade no próprio endereço público do site (`?grade=PCS3110~2027101`), sem servidor.

**Como conferir** (no SQL Editor do Supabase):

```sql
-- Últimas buscas no USPolis e no JupiterWeb (ok vazio: rodada em andamento ou cortada)
select * from private.room_sync_log order by id desc limit 5;
select * from private.class_section_sync_log order by id desc limit 5;
-- O que está no ar
select (select count(*) from public.rooms) as salas,
       (select count(*) from public.room_occupations where date = current_date) as ocupacoes_hoje,
       (select count(*) from public.class_sections) as turmas,
       (select count(*) from private.class_section_checks) as disciplinas_lidas;
-- Buscar no USPolis agora (respeita a trava de 1 hora)
select private.sync_rooms();
-- Pedir uma rodada do JupiterWeb (só faz algo entre 3h e 6h de São Paulo)
select private.request_class_sections_sync();
```

**Frágil ou pendente:**

- As duas fontes são internas e não documentadas: mudam sem aviso. O que fazer está em [pontos de falha](pontos-de-falha.md#uspolis-e-jupiterweb).
- O USPolis só tem o que alguém registrou: "livre" quer dizer "sem nada registrado". Fora do período letivo quase não há ocupações.
- Entre um semestre e outro, o JupiterWeb tira as turmas do ar antes de publicar as novas. As turmas do último semestre publicado ficam guardadas enquanto nenhuma disciplina da rodada vier com turmas.
- Depende de `public.disciplines`: se a frente Disciplinas parar de atualizar a lista, disciplina nova não entra na fila (a não ser que o USPolis a tenha).
- O `.ics` vai até o último dia de aula que o JupiterWeb publica. Turma sem essa data fica sem fim, e a tela explica como apagar a série.
