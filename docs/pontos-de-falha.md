# Pontos de falha

O que pode quebrar quando uma dependência é atualizada ou quando algo de fora muda de funcionamento, como isso aparece e por onde começar a investigar. Procure o sintoma na tabela e siga para a seção da peça.

Toda dependência nova (biblioteca, serviço, fonte de dados) ganha uma seção aqui no mesmo PR que a introduz. Quando um problema real acontecer, acrescente o que aprendeu na seção da peça.

## Primeiro, sempre

1. **Veja o que mudou por último:** o [CHANGELOG](../CHANGELOG.md) e `git log --oneline -15`. Muitas vezes o problema começou no último PR.
2. **Rode a verificação:** `npm run build:web && npm run test:web`. É o mesmo que o CI **Verificar** roda em todo PR. O nome do teste que falhou já aponta a peça.
3. **Veja se o Supabase está no ar:** no [painel do projeto](https://supabase.com/dashboard/project/pltakuckkespejbqgviw), o status deve ser *Healthy*. Um projeto pausado derruba tudo que lê dados.
4. **Veja os registros do banco:** as consultas em [backend.md](backend.md) mostram as últimas buscas de dados externos e as execuções do agendador.

## Por sintoma

| Sintoma | Peça provável |
|---|---|
| O cardápio não muda há dias, ou "Conferido na USP" mostra uma data antiga | [Fonte do cardápio da USP](#fonte-do-cardápio-da-usp) ou [agendador](#agendador-e-extensões-do-banco) |
| A semana nova não aparece na segunda-feira | [Fonte do cardápio da USP](#fonte-do-cardápio-da-usp) (a USP ainda não publicou, ou mudou o formato) |
| Um restaurante sumiu ou tem o cardápio de outro | [Fonte do cardápio da USP](#fonte-do-cardápio-da-usp) (códigos dos restaurantes) |
| Todas as telas com dados dão erro, no site e no app | [Plataforma Supabase](#plataforma-supabase) (projeto pausado ou chave trocada) |
| O aviso "Sem conexão" aparece com internet | [Plataforma Supabase](#plataforma-supabase) ou [biblioteca do Supabase](#biblioteca-do-supabase-no-app) |
| "Hoje" mostra o dia errado perto da meia-noite | [Datas e fuso horário](#datas-e-fuso-horário) |
| A área do aluno diz que um bandejão está aberto num feriado, ou fechado quando abriu | [Horários dos bandejões](#horários-dos-bandejões) |
| O build falha com "Faltam EXPO_PUBLIC_SUPABASE_URL..." | [GitHub Pages e Actions](#github-pages-e-github-actions) (variáveis do repositório) |
| O site publicado fica em branco, sem estilo ou com links quebrados | [GitHub Pages e Actions](#github-pages-e-github-actions) (`baseUrl`) |
| Título ou descrição errados ao compartilhar um link, ou o teste "HTML estático" falha | [Expo e Expo Router](#expo-e-expo-router) (metadados) |
| O `tsc` diz que uma rota "não é atribuível" | [Expo e Expo Router](#expo-e-expo-router) (rotas tipadas) |
| O Expo Go no celular se recusa a abrir o projeto | [Expo Go e celular](#expo-go-e-celular) |
| Um bloco do Início ou do Grêmio não aparece ao rolar | [Movimento](#movimento) |
| Atlética ou Parcerias dizem que não foi possível carregar | [Plataforma Supabase](#plataforma-supabase). Confira também se as migrações `create_matches` e `create_internships` foram aplicadas ([backend.md](backend.md#atlética)) |
| O teste de "nada passa da borda" ou de "palavra partida" falha | Mudança de layout ou de fonte. Veja os prints no artefato do CI |
| A Agenda diz "Nenhuma data pela frente" | [Datas da Agenda](#datas-da-agenda) (o calendário do ano acabou e o do ano seguinte não entrou) |
| Uma página do guia some, ou o build falha ao gerar as páginas do guia | [Páginas de conteúdo](#páginas-de-conteúdo) |
| Um PDF do Fuja abre com erro, ou um material novo não aparece na tela | [Catálogo do Fuja](#catálogo-do-fuja) |
| Um link ou uma formatação num texto do guia aparece como texto puro | [Páginas de conteúdo](#páginas-de-conteúdo) (Markdown fora do aceito) |
| Salas e grade diz que não conseguiu carregar, ou "O USPolis não responde desde..." | [USPolis e JupiterWeb](#uspolis-e-jupiterweb) |
| O montador ou "Onde é a minha aula" dizem que as turmas ainda não chegaram, ou mostram o semestre passado | [USPolis e JupiterWeb](#uspolis-e-jupiterweb) (JupiterWeb entre semestres ou Edge Function parada) |
| O Supabase CLI tenta recriar tabelas que já existem | [Plataforma Supabase](#plataforma-supabase) (nomes das migrações) |
| Circulares: "A posição ao vivo dos ônibus não está funcionando agora" o tempo todo | [Posição ao vivo (Olho Vivo)](#posição-ao-vivo-olho-vivo) |
| Circulares: uma linha some do mapa, uma parada está no lugar errado ou o horário não bate | [Trajetos dos circulares (GTFS)](#trajetos-dos-circulares-gtfs) |
| O mapa do campus fica em branco, sem prédios, ou não arrasta | [Mapa do campus (OpenStreetMap)](#mapa-do-campus-openstreetmap) |
| A maquete do campus não abre, ou um bandejão está no lugar errado | [Campus em 3D](#campus-em-3d-threejs) |
| O site abre sem cabeçalho, com a navegação empilhada ou com a fonte do sistema | [Identidade visual](#identidade-visual) |
| Disciplinas: a ficha diz que ainda não foi copiada há dias, ou a busca não acha uma disciplina nova | [JupiterWeb (disciplinas)](#jupiterweb-disciplinas) |

## Por peça

### Fonte do cardápio da USP

**Do que depende:** de uma chamada interna, não documentada, da [página pública de cardápio da USP](https://uspdigital.usp.br/rucard/Jsp/cardapioSAS.jsp?codrtn=6) (protocolo DWR). A USP pode mudá-la sem aviso. Ela está em `private.sync_menus()` e `private.parse_menu_response()`, na migração `*_create_menus.sql`.

**O que pode mudar e quebrar:**

- O endereço ou o nome do método (`CardapioControleDWR.obterCardapioRestUSP`).
- Os campos obrigatórios do pedido. Sem a linha `windowName=`, por exemplo, a USP responde com erro.
- O formato da resposta: o nome dos campos (`cdpdia`, `dtarfi`, `tiprfi`, `vlrclorfi`, `obscdp`, `obscdpsmn`), `A` e `J` para almoço e jantar, `FECHADO` para fechado, `<br>` separando os itens.
- Os códigos dos restaurantes (6 Central, 7 Prefeitura, 8 Física, 9 Químicas), que são o `id` de `public.restaurants`.
- A USP pode bloquear ou limitar os pedidos vindos do Supabase (servidores da AWS em São Paulo).

**Como aparece:** `private.menu_sync_log` com `ok = false` e o erro em `detail`. O app continua mostrando o último cardápio salvo, e "Conferido na USP em" para de avançar.

**Por onde começar:**

1. Leia o erro no registro: `select * from private.menu_sync_log order by id desc limit 8;`
2. Repita o pedido fora do banco. Se este comando devolver `dwr.engine.remote.handleCallback("0","0",[{cdpdia:...`, a fonte está igual e o problema é do nosso lado:

   ```sh
   curl -s https://uspdigital.usp.br/rucard/dwr/call/plaincall/CardapioControleDWR.obterCardapioRestUSP.dwr \
     -H 'Content-Type: text/plain' \
     --data-binary $'callCount=1\nwindowName=\nnextReverseAjaxIndex=0\nc0-scriptName=CardapioControleDWR\nc0-methodName=obterCardapioRestUSP\nc0-id=0\nc0-param0=string:6\nbatchId=0\ninstanceId=0\npage=%2Frucard%2FJsp%2FcardapioSAS.jsp%3Fcodrtn%3D6\nscriptSessionId=\n'
   ```

3. Se a resposta mudou, abra a página pública no navegador, com as ferramentas de desenvolvedor na aba Rede, e veja que pedido ela faz agora.
4. Corrija numa migração nova, com `create or replace function`, e rode `select private.sync_menus();` para conferir.

### Agendador e extensões do banco

**Do que depende:** das extensões `pg_cron`, que agenda as buscas, e `http`, que faz o pedido à USP de dentro do banco. O agendamento `sync-menus` roda a cada 3 horas, no minuto 7, **em UTC**: 21:07, 00:07, 03:07 em São Paulo, e assim por diante.

**O que pode mudar e quebrar:**

- Uma atualização do Postgres feita pelo Supabase pode mudar ou desativar uma extensão. A `http` é a mais sujeita a isso.
- Um agendamento apagado ou desativado pelo painel não deixa erro em lugar nenhum: as buscas só param.
- A `http` espera até 20 segundos por restaurante. Se a USP ficar lenta, a busca falha por tempo esgotado.

**Como aparece:** nada novo em `private.menu_sync_log` depois do horário previsto.

**Por onde começar:**

```sql
-- O agendamento existe e está ativo?
select jobname, schedule, active from cron.job;
-- As últimas execuções e seus erros
select status, start_time, return_message from cron.job_run_details order by start_time desc limit 5;
-- As extensões estão instaladas?
select extname, extversion from pg_extension where extname in ('http', 'pg_cron');
```

A alternativa, se a `http` deixar de existir, é uma Edge Function chamada pelo `pg_cron`. O `pg_net`, a outra extensão de pedidos do Supabase, só envia JSON, e a USP espera texto.

### Plataforma Supabase

**Do que depende:** do projeto `site-gremio` no plano gratuito ([README](../README.md#serviços-e-acessos)).

**O que pode mudar e quebrar:**

- **Pausa por inatividade.** O plano gratuito pausa projetos com pouco uso do banco em 7 dias. Antes, o Supabase manda um e-mail de aviso a quem é dono da organização. As buscas do agendador talvez não contem como uso. Enquanto o site tiver pouco público, alguém precisa ficar de olho nesse e-mail. O projeto pausado pode ser retomado no painel por até 90 dias. O plano Pro não pausa.
- **Chave publicável trocada ou apagada.** Ela está compilada no site e nos apps. Trocá-la quebra os apps instalados até saírem versões novas. Por isso, crie a chave nova, publique site e apps com ela, e só depois apague a antiga. Ela fica em `.env.local` e nas variáveis do repositório no GitHub (`EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`).
- **Nomes das migrações.** O Supabase registra cada migração aplicada com uma versão (`AAAAMMDDHHMMSS`). O nome do arquivo em [supabase/migrations/](../supabase/migrations/) precisa começar com essa mesma versão. Se não começar, o Supabase CLI (`supabase db push`) acha que a migração não foi aplicada e tenta aplicá-la de novo. Quem aplica a migração pelo conector do Supabase (como o Claude faz) recebe a versão do horário em que aplicou, e precisa renomear o arquivo para ela.
- **Mudanças nas regras de acesso.** Uma política de RLS alterada pode esconder dados (a tela fica vazia, sem erro) ou expô-los. Depois de mudar o banco, rode o verificador de segurança.

**Por onde começar:**

```sql
-- As migrações que o banco conhece, para comparar com os arquivos
select version, name from supabase_migrations.schema_migrations order by version;
```

Confira também o status do projeto e o verificador de segurança (*Advisors*) no painel.

### Biblioteca do Supabase no app

**Do que depende:** de `@supabase/supabase-js`, em [src/lib/supabase.ts](../src/lib/supabase.ts) e [src/lib/menus.ts](../src/lib/menus.ts).

**O que pode mudar e quebrar:**

- Hoje a biblioteca repete um pedido que falhou 3 vezes (depois de 1, 2 e 4 segundos), por isso o aviso "Sem conexão" leva cerca de 7 segundos para aparecer. Se uma versão nova mudar isso, o teste "sem internet" pode falhar por tempo, e não por erro do app.
- `.gte('menus.date', hoje)` filtra os cardápios **dentro** de cada restaurante: um restaurante sem cardápio continua vindo, com a lista vazia. Uma mudança nesse comportamento faria restaurantes sumirem da tela.

**Por onde começar:** o teste do cardápio em [e2e/web.spec.ts](../e2e/web.spec.ts). No navegador, a aba Rede mostra o pedido a `/rest/v1/restaurants` e a resposta.

### Páginas de conteúdo

**Do que depende:** da tabela `public.pages`, do leitor de Markdown próprio ([src/lib/markdown.ts](../src/lib/markdown.ts)) e, no build do site, de `generateStaticParams` e `generateMetadata` em [src/app/guide/[slug].tsx](../src/app/guide/[slug].tsx), que buscam as páginas no Supabase.

**O que pode mudar e quebrar:**

- **O build depende do banco.** Com o Supabase fora do ar ou pausado, o build do site falha ao listar as páginas.
- **Página nova sem HTML próprio.** Ela abre normalmente, mas até o build seguinte o endereço responde com o código 404, e buscadores não a encontram. Rodar o fluxo de publicação de novo (*Actions* > deploy-web > *Run workflow*) resolve.
- **Markdown fora do subconjunto.** Tabelas, imagens, listas numeradas e links com endereço que não seja `https://`, `mailto:` ou `/rota` aparecem como texto. Isso é de propósito, para um texto no banco não rodar código no site. Para aceitar mais, mude `src/lib/markdown.ts` e os testes em `e2e/markdown.spec.ts`.
- **Vídeo do YouTube fora do ar.** Os textos das tradições levam a vídeos do YouTube por link, sem player embutido. Se o vídeo for apagado ou ficar privado, o link abre a página de vídeo indisponível do YouTube: troque ou tire o link no texto.
- **Mudança de Expo Router.** O build hoje espera `generateStaticParams` assíncrono e passa os parâmetros da rota para `generateMetadata(request, params)`. Se isso mudar, os testes do guia falham.

**Por onde começar:** `npx playwright test -g "guia|markdown"` e a consulta da árvore do guia em [backend.md](backend.md#páginas-de-conteúdo).

### Catálogo do Fuja

**Do que depende:** das tabelas `fuja_subjects` e `fuja_files`, que dizem à tela o que existe e onde está cada PDF, e do bucket `fujas` no Storage, onde os PDFs estão. Os dois são mantidos à mão, em passos separados ([fujas.md](fujas.md#material-novo-passo-a-passo)).

**O que pode mudar e quebrar:**

- **Catálogo e Storage divergem.** PDF apagado ou renomeado no Storage sem gerar o catálogo de novo: o link continua na tela e o Storage responde 400 (objeto não encontrado). PDF enviado sem gerar o catálogo: ele existe, mas a tela não mostra.
- **Caminho público do Storage.** O endereço do PDF é montado por `supabase.storage.getPublicUrl` ([src/lib/fujas.ts](../src/lib/fujas.ts)). Se o bucket deixar de ser público ou mudar de nome, todos os links quebram de uma vez.
- **Build depende do banco**, como nas páginas de conteúdo: sem o Supabase, o build falha ao gerar as páginas das matérias. Matéria nova abre pela navegação, mas o endereço direto só tem HTML próprio depois do build seguinte.
- **Nome de arquivo novo.** O script só reconhece os padrões de [fujas.md](fujas.md#catálogo-o-que-a-tela-mostra) e para com erro diante de outro.
- **Pasta local perdida.** Os `dados.json` (nomes dos blocos, ressalvas das provas) só existem na pasta local do material. Sem ela o script para com erro e o catálogo não pode ser gerado de novo; o que está no banco continua valendo.

**Por onde começar:** a consulta de conferência em [backend.md](backend.md#catálogo-do-fuja), que lista o que está só num dos lados. Depois, `npx playwright test e2e/fujas.spec.ts`.

### Questões do Fuja

**Do que depende:** das tabelas de questões ([backend.md](backend.md#questões-do-fuja)), geradas dos `dados.json` da pasta local do material por `scripts/fujas/questoes.mjs`, e do catálogo, para onde as provas apontam.

**O que pode quebrar e como aparece:**

- **Página errada no `dados.json`.** O link do banco abre o PDF na página errada. O script não confere o número de páginas do PDF; a conferência de 2026-12-21 achou as 493 páginas dentro dos PDFs.
- **`#page=N` ignorado.** Alguns leitores de PDF (sobretudo no Android) abrem na primeira página. O link continua levando ao PDF certo.
- **Prova sem questões no banco.** A matéria não mostra o link do Raio-X daquela prova, e a página dela diz "Prova não encontrada".

**Por onde começar:** `npx playwright test e2e/fuja-raio-x.spec.ts` e a consulta `select subject_slug, exam, count(*) from fuja_papers group by 1, 2`.

### Conversão e conferência do Fuja

**Do que depende:** do `pdftotext` (pacote poppler), dos scripts em [scripts/fujas/](../scripts/fujas/) e do modelo com que os PDFs foram feitos (cabeçalho, rodapé, créditos e títulos de questão). O padrão está em [fujas.md](fujas.md).

**O que pode mudar e quebrar:**

- **Modelo de PDF novo.** O conferidor tira do texto do PDF o cabeçalho, o rodapé e os créditos por expressões regulares (`PDF_BOILERPLATE` e `cleanPdfText` em `lib.mjs`). Um rodapé com outra frase aparece como "caracteres só no PDF" em todos os arquivos daquele modelo.
- **Versão nova do `pdftotext`.** Pode mudar a ordem em que o texto sai (frações, índices) ou a quebra de linha. A contagem de caracteres não depende da ordem, mas a busca das páginas (`locatePages`) e o corte da introdução dos blocos dependem.
- **Comando Typst sem regra.** O `typst-para-md.mjs` só conhece o subconjunto que o modelo `fdn.typ` usa e avisa ("aviso: ...") o que não reconheceu. Aviso ignorado é texto perdido.
- **Arquivo sem PDF ao lado.** O conferidor acusa "PDF não está na pasta": os PDFs não estão no git e precisam ser baixados antes.

**Por onde começar:** `node scripts/fujas/conferir.mjs fujas/<matéria>/<prova>`. Se todos os arquivos de um modelo falham com os mesmos caracteres, o problema está na limpeza do PDF, não nos Markdowns.

### Datas da Agenda

**Do que depende:** de alguém cadastrar as datas em `public.events` (hoje, por migração) a partir do Calendário Escolar que a Pró-Reitoria de Graduação publica em PDF, um por ano. A lógica de datas está em [src/lib/calendar.ts](../src/lib/calendar.ts).

**O que pode mudar e quebrar:**

- **O ano acaba.** As datas de 2027 vão até 13 de dezembro de 2027. Depois disso, a lista mostra "Nenhuma data pela frente" e a grade fica sem traços, sem erro nenhum. O Calendário de 2028 precisa entrar antes, numa migração nova ([backend.md](backend.md#agenda)).
- **A USP muda uma data no meio do ano.** O PDF pode ser republicado com outra data. Nada avisa: corrija a linha numa migração (`update`, mantendo o `id`, para o `.ics` de quem já importou atualizar em vez de duplicar).
- **O nome de uma trilha muda.** As datas e a escolha guardada no aparelho se ligam à trilha pelo nome. Se um grupo de extensão mudar de nome, mude `events.track` na mesma migração; quem já o acompanhava precisa marcar de novo.
- **Entra um centro acadêmico, uma modalidade ou um curso.** A lista está em [src/lib/tracks.ts](../src/lib/tracks.ts) e o logo, em [src/art/track-marks.ts](../src/art/track-marks.ts). Os grupos de extensão vêm do banco sozinhos.
- **O endereço do PDF muda.** O link "Fonte" da tela quebra. Corrija `source_url`.
- **Fuso.** As datas são de dia inteiro e "hoje" é calculado no fuso de São Paulo (`todayInSaoPaulo`). As contas de dia usam o meio-dia UTC, que não muda de dia em nenhum fuso. Se o motor JavaScript do app não tiver os dados de fuso, ver [Datas e fuso horário](#datas-e-fuso-horário).
- **Calendários que leem o `.ics` de outro jeito.** O alarme da véspera (`TRIGGER:-PT15H`) funciona no calendário do iPhone; o Google Agenda ignora alarmes de arquivos importados. Um calendário que não respeite o `UID` duplica os eventos quando o arquivo é importado de novo.
- **Testes presos a 2027.** `e2e/agenda.spec.ts` para o relógio em 20/12/2026 e confere 28 datas no `.ics` do padrão e 37 em "Ver tudo". Ao acrescentar ou corrigir datas, atualize esses números.

**Por onde começar:** `select track, min(starts_on), max(ends_on) from public.events group by track;` e `npx playwright test e2e/agenda.spec.ts`.

### Horários dos bandejões

**Do que depende:** de `public.restaurant_hours`, com os horários de dias letivos que vieram do site antigo (a conferir), e do "fechado" que a USP publica no cardápio (`menus.is_closed`). A conta de aberto ou fechado está em [src/lib/restaurants-now.ts](../src/lib/restaurants-now.ts), com a hora de São Paulo.

**O que pode mudar e quebrar:**

- **A USP muda um horário.** Nada avisa. Corrija a linha numa migração e o texto da página Bandejões do guia, que repete os horários.
- **Feriado, férias ou greve.** A tabela só tem dias letivos. Almoço e jantar só aparecem abertos com o cardápio do dia publicado pela USP, e o café segue o almoço. Se a USP publicar o cardápio de um dia em que o bandejão não abre, sem marcá-lo como fechado, o Início mostra o bandejão aberto.
- **A busca do cardápio falha.** Sem o cardápio de hoje, nenhum bandejão aparece aberto ("Sem cardápio publicado hoje"): ver [Fonte do cardápio da USP](#fonte-do-cardápio-da-usp).
- **Fuso.** O dia da semana e a hora vêm de `Intl` com `America/Sao_Paulo`; ver [Datas e fuso horário](#datas-e-fuso-horário).

**Por onde começar:** `select * from public.restaurant_hours order by restaurant_id, weekday, opens_at;` e `npx playwright test e2e/gremio.spec.ts -g início`.

### Trajetos dos circulares (GTFS)

**Do que depende:** do GTFS da SPTrans (arquivo zip de dados abertos), baixado à mão pelo script [scripts/circulares/gtfs.mjs](../scripts/circulares/gtfs.mjs) do espelho do Mobility Database (`files.mobilitydatabase.org/mdb-8/latest.zip`). O resultado fica em `public.bus_lines.directions` ([backend.md](backend.md#circulares)).

**O que pode mudar e quebrar:**

- **A SPTrans muda uma linha.** Trajeto, paradas ou horário novos não chegam sozinhos: a tela mostra o que foi gerado da última vez. A linha extinta continua na tela até sair da tabela. O GTFS de dezembro de 2026 vale até 1º/7/2027 (`gtfs_valid_until`).
- **O espelho muda de endereço ou sai do ar.** O script falha ao baixar. Baixe o zip na [área de desenvolvedores da SPTrans](https://www.sptrans.com.br/desenvolvedores/) e passe o caminho: `node scripts/circulares/gtfs.mjs gtfs.zip`.
- **Formato do arquivo.** O script lê `trips.txt`, `shapes.txt`, `stop_times.txt`, `stops.txt`, `frequencies.txt` e `calendar.txt`, com as colunas do padrão GTFS. Um zip em ZIP64 (arquivo maior que 4 GB) faz o leitor parar com erro; hoje o zip tem 14 MB.
- **O `route_id` muda** (por exemplo, `8084-10` vira outro código). O script diz "NÃO ESTÁ NO GTFS" para a linha, e o Olho Vivo também deixa de achá-la.
- **Horário de fim de semana.** O GTFS da SPTrans traz um só calendário por linha. Nas linhas de fim de semana (8012, 8022), ele mostra só a madrugada dos dias úteis; por isso o texto delas é escrito à mão.
- **O mapa muda de tamanho.** O script recorta os trajetos no retângulo `region` de `src/data/campus-map.json`. Mudou o retângulo do mapa? Gere os trajetos de novo.

**Por onde começar:** rode o script e leia o resumo que ele imprime (horário, intervalo e paradas por linha). Depois, a consulta de conferência em [backend.md](backend.md#circulares).

### Posição ao vivo (Olho Vivo)

**Do que depende:** da [API Olho Vivo](https://www.sptrans.com.br/desenvolvedores/api-do-olho-vivo-guia-de-referencia/) da SPTrans (`api.olhovivo.sptrans.com.br/v2.1`) e do segredo `SPTRANS_TOKEN` nas Edge Functions do Supabase. A função é [supabase/functions/bus-positions/index.ts](../supabase/functions/bus-positions/index.ts).

**O que pode mudar e quebrar:**

- **Sem segredo ou chave recusada.** A função responde `{ ok: false, motivo: "sem-chave" }` ou `"chave-recusada"`. A chave pode ser revogada se a conta da SPTrans ficar inativa.
- **A versão da API muda** (`v2.1` sai do ar). A função responde `sptrans-404` ou `sptrans-indisponivel`.
- **O formato da resposta muda.** A função usa `/Login/Autenticar` (responde `true` e devolve um cookie), `/Linha/Buscar` (campos `cl`, `sl`, `lt`, `tl`) e `/Posicao/Linha` (campo `vs`, e em cada ônibus `py`, `px`, `a`, `ta`). Campo renomeado: a lista de ônibus vem vazia, sem erro, e a tela diz que nenhum ônibus está rodando.
- **Posições velhas.** Quando todas as posições têm mais de 3 minutos, o app trata como fora do ar. Isso acontece de madrugada, quando os rastreadores param.
- **A SPTrans limita pedidos.** A função pede 9 linhas (de 1 a 2 pedidos cada) a cada 15 s no máximo por instância. Se a SPTrans passar a recusar, aumente `CACHE_MS`.
- **Linha nova.** A lista `LINES` da função precisa ter a linha; senão o mapa mostra o trajeto e nunca os ônibus.

**Por onde começar:** `curl -s https://pltakuckkespejbqgviw.supabase.co/functions/v1/bus-positions` mostra o `motivo`. Os registros ficam no painel do Supabase, em *Edge Functions > bus-positions > Logs*. Para testar a SPTrans fora da função: `curl -s -X POST "https://api.olhovivo.sptrans.com.br/v2.1/Login/Autenticar?token=<a chave>"` deve responder `true`.

### JupiterWeb (disciplinas)

**Do que depende:** de três páginas públicas do [JupiterWeb](https://uspdigital.usp.br/jupiterweb/), sem documentação: a lista `jupDisciplinaLista` (HTML) e as consultas `pubListarCursoEntrada`, `pubGradeCurricular` e `pubObterDisciplina` do `ControlePublicoDWR` (protocolo DWR). Quem pede é `private.sync_disciplines()`, pela extensão `http` e pelo agendamento `sync-disciplines` do pg_cron, nas migrações `*_create_disciplines.sql` e `*_disciplines_waits_and_redaction.sql` ([backend.md](backend.md#disciplinas)).

**O que pode mudar e quebrar:**

- **O endereço ou o nome de uma consulta.** O JupiterWeb responde com erro HTTP ou com `handleException`. A etapa falha e o registro guarda a mensagem. Depois de uma tentativa, as grades esperam 6 horas e o catálogo 24 horas; numa falha de rede ou HTTP, as fichas esperam 1 hora.
- **Os campos do pedido.** O corpo imita o que a página pública manda (`callCount`, `c0-scriptName`, `c0-param0=string:<consulta>`, os parâmetros como `c0-e1` e `c0-param1=Object_Object:{...}`, `page=/jupiterweb/jupCarreira.jsp`). Um campo novo obrigatório faz o JupiterWeb recusar.
- **O formato da resposta DWR.** O leitor espera `remote.handleCallback("..","..",<valor>);` seguido de `})();` e `//#DWR-END#`, com as strings entre aspas duplas e acentos escapados (`\u00E1`). Uma string com aspas simples ou um escape que o JSON não aceita (como `\'`) quebra a leitura daquele pedido.
- **Os nomes dos campos.** Grade: `coddis`, `nomdis`, `creaul`, `cretrb`, `tipobg` (`O`, `L`, `V`), `numsemidl`. Cursos: `codcur`, `codhab`, `nomhab`. Ficha: `nomdis`, `creaul`, `cretrb`, `pgmrsudis`, `objdis`, `pgmdis`, `dscmtdavl`, `crtavl`, `dscnorrcp`, `dscbbgdis`. Campo renomeado: a ficha chega vazia ou sem nome (e a etapa registra "ficha sem nome").
- **A lista do catálogo em HTML.** A função procura `sgldis=<sigla>&verdis=<n>...>nome<`. Se a página mudar e vierem menos de 800 disciplinas, a etapa falha de propósito e nada é sobrescrito.
- **Codificação.** As páginas vêm em ISO-8859-1. A extensão `http` converte pelo `charset` do cabeçalho; se a USP deixar de mandá-lo, os acentos do catálogo saem trocados (a ficha não, porque vem escapada).
- **Bloqueio ou lentidão.** O JupiterWeb pode limitar pedidos vindos do Supabase (servidores da AWS em São Paulo). O tempo de espera é 20 s por pedido e 120 s para o catálogo.
- **Tempo máximo da rodada.** O agendamento roda com `set statement_timeout = '5min'`; o padrão do pg_cron seria 120 s, menos que o pior caso das grades (12 pedidos de até 20 s). Se a rodada passar de 5 minutos, o Postgres a cancela e o cancelamento **não** passa pelo tratamento de erro da função: nada aparece em `private.discipline_sync_log`. Só se vê em `cron.job_run_details` (`status = 'failed'`, `return_message` com "canceling statement due to statement timeout").

**Como aparece:** `private.discipline_sync_log` com `ok = false` e o erro em `detail`. A tela continua mostrando o que já foi buscado; a ficha nunca buscada diz que ainda não foi copiada, e a data "Copiada do JupiterWeb em" para de avançar.

**Por onde começar:**

1. Leia o erro: `select ran_at, step, target, ok, detail from private.discipline_sync_log order by id desc limit 10;`. Se o registro estiver parado, veja se a rodada está sendo cancelada: `select start_time, status, return_message from cron.job_run_details where jobid = (select jobid from cron.job where jobname = 'sync-disciplines') order by start_time desc limit 5;`
2. Repita o pedido de uma ficha fora do banco. Se a resposta começar por `throw 'allowScriptTagRemoting is false.';` e tiver `handleCallback("0","0",{coddis:"MAT2453",...`, o JupiterWeb está igual e o problema é do nosso lado:

   ```sh
   curl -s https://uspdigital.usp.br/jupiterweb/dwr/call/plaincall/ControlePublicoDWR.obter.dwr \
     -H 'Content-Type: text/plain' \
     --data-binary $'callCount=1\nwindowName=\nc0-scriptName=ControlePublicoDWR\nc0-methodName=obter\nc0-id=0\nc0-param0=string:pubObterDisciplina\nc0-e1=string:MAT2453\nc0-e2=number:0\nc0-param1=Object_Object:{coddis:reference:c0-e1, verdis:reference:c0-e2}\nbatchId=0\ninstanceId=0\npage=%2Fjupiterweb%2FjupCarreira.jsp\nscriptSessionId=0000000000000000\n'
   ```

3. Se mudou, abra a ficha de uma disciplina no JupiterWeb com as ferramentas de desenvolvedor na aba Rede e veja que pedido a página faz agora. O projeto [usp-mcp](https://github.com/CaioCastro1/mcp-usp), que mapeou esse caminho, pode já ter se adaptado.
4. Corrija numa migração nova, com `create or replace function`, e rode `select private.sync_disciplines();` para conferir.

### Mapa do campus (OpenStreetMap)

**Do que depende:** do arquivo `src/data/campus-map.json`, gerado do OpenStreetMap pela API Overpass por [scripts/campus-map/build.mjs](../scripts/campus-map/build.mjs) e guardado no repositório; de `react-native-svg`, que desenha; no iOS e no Android, de `react-native-gesture-handler`, que dá o arrasto e a pinça ([src/components/map-gestures.tsx](../src/components/map-gestures.tsx)). Na web, os gestos usam os eventos de ponteiro do navegador ([map-gestures.web.tsx](../src/components/map-gestures.web.tsx)), para não carregar o gesture-handler e o reanimated. O componente é [src/components/campus-map.tsx](../src/components/campus-map.tsx).

**O que pode mudar e quebrar:**

- **Os servidores da Overpass estão cheios.** São públicos e vivem lotados: o script tenta três servidores e espera entre as tentativas. Uma resposta parcial (com `remark`) conta como falha. Isso só afeta quem gera o arquivo de novo; o app não depende da Overpass.
- **O OpenStreetMap muda.** Um prédio da Poli apagado e redesenhado ganha outro id: o script avisa "Prédios da Poli que sumiram" e ele passa a aparecer como prédio comum. Corrija a lista `POLI_BUILDINGS`. O contorno do campus é a relação 20199272; se ela mudar, o mapa fica sem o fundo verde.
- **Atribuição e licença.** A licença ODbL exige o crédito "© colaboradores do OpenStreetMap" visível junto do mapa. Ele está no componente; não o tire. O `src/data/campus-map.json` é uma base de dados derivada do OpenStreetMap e segue a ODbL (campos `source` e `license` do arquivo).
- **Atualização de `react-native-svg`.** O mapa usa `vectorEffect="non-scaling-stroke"` (a espessura das linhas não muda com o zoom). Se uma versão parar de aceitar, as linhas engrossam ao aproximar.
- **Atualização de `react-native-gesture-handler`.** O iOS e o Android usam a API de hooks da versão 3 (`usePanGesture`, `usePinchGesture`, `useSimultaneousGestures`) com `runOnJS`. Mudança nessa API quebra o arrasto; os botões + e − continuam. Arrasto com um dedo só começa de lado (`activeOffsetX`/`failOffsetY`), para a página continuar rolando; com dois dedos, em qualquer direção.
- **Ainda não testado num celular de verdade:** o arrasto dentro da tela que rola e o desempenho do desenho com zoom.
- **Teste de "nada passando da borda".** O desenho continua além da moldura do mapa, que o recorta (`overflow: hidden`). Com o mapa aproximado (como em "Onde fica cada engenharia"), as ruas e os prédios passam da borda da tela. Por isso a checagem de `e2e/web.spec.ts` ignora o que está dentro de um `svg`, mas confere o próprio `svg`. Não troque isso por ignorar tudo o que um contêiner recorta: o `body` e as áreas de rolagem também têm overflow escondido, e a checagem deixaria de achar qualquer coisa.
- **Prédios da Poli fora do desenho.** As posições dos prédios de cada curso ("Onde fica cada engenharia") estão em [src/lib/poli-buildings.ts](../src/lib/poli-buildings.ts), separadas do `campus-map.json`. Gerar o mapa de novo não as muda; um prédio novo ou mudado se corrige ali.

**Por onde começar:** `npx playwright test e2e/buses.spec.ts`. Para gerar o mapa de novo: `node scripts/campus-map/build.mjs` e confira a tela das circulares.

### Campus em 3D (three.js)

**Do que depende:** de `three` e de WebGL 2, só na web ([src/components/campus-scene.web.tsx](../src/components/campus-scene.web.tsx) e [src/lib/campus-scene/](../src/lib/campus-scene/)), e do mesmo `campus-map.json` do mapa em 2D. Sem WebGL, no iOS e no Android, a página mostra o mapa em 2D.

**O que pode mudar e quebrar:**

- **Um `import` comum de `three`.** Ele (cerca de 205 kB comprimidos) só pode ser carregado por `import()` em `campus-scene.web.tsx`; de outro jeito, vai para o pacote de todas as páginas. Um teste confere.
- **Id de restaurante novo ou trocado.** A posição de cada bandejão está em [places.ts](../src/lib/campus-scene/places.ts), ligada ao id de `public.restaurants`. As posições ainda precisam ser conferidas.
- **Gerar o mapa de novo.** Prédios, ruas e trajetos vêm dos mesmos dados: confira as duas telas.
- **Computador sem placa de vídeo.** A página reconhece o desenho por software pelo nome (SwiftShader, llvmpipe) e tira sombras e movimento. Um nome fora da lista cai no modo completo, que fica lento.
- **Celular simples.** Numa simulação de aparelho 4 vezes mais lento, a maquete levou de 3 a 7 s para abrir, com o mapa em 2D na tela enquanto isso. Ainda não foi testada num celular de verdade, nem no Safari ou no Firefox.
- **O caminho a pé dá uma volta estranha ou não chega.** Ele usa as ruas e os caminhos do `campus-map.json` ([campus-routes.ts](../src/lib/campus-routes.ts)). Duas vias só se ligam se passam pelo mesmo ponto do desenho, e o script guarda todo cruzamento por isso: se a simplificação mudar, a malha se parte. Via fechada a pedestres no OpenStreetMap não entra. As subidas não contam.
- **A entrada do CEPEUSP** em [places.ts](../src/lib/campus-scene/places.ts) é aproximada e precisa ser conferida.

**Por onde começar:** `npx playwright test e2e/campus.spec.ts` e abrir `/guide/campus`.

### Movimento

**Do que depende:** só de CSS ([motion.css](../src/motion.css)) e das classes que os desenhos em `src/art/` levam para lá. A rolagem usa `animation-timeline` ([decisão 0015](decisoes/0015-rolagem-em-css.md)).

**O que pode mudar e quebrar:**

- **Navegador antigo** (Safari antes do 26, Firefox antes do 159): não conhece `animation-timeline`. Nada acompanha a rolagem, e tudo aparece no lugar.
- **Uma peça animada pela rolagem dentro de uma caixa com `overflow: hidden`.** O navegador toma a caixa por quem rola, e a peça trava. Dê o `view-timeline` ao bloco de fora e use o nome dele na peça, como em `.history-band`.
- **Virada em 3D que fica na página** (`preserve-3d`, `backface-visibility`): cada peça vira uma camada da placa de vídeo o tempo todo. Com 45 azulejos, isso atrasava metade dos quadros no Início. Vire em 2D (`scaleX`).
- **Redesenhar uma cena e perder a classe** (`arm-wave`, `spin`, `steam`, ou a ação de um cômodo do Prédio, como `launch` e `tear`): a peça fica parada. Sem a classe `person`, a pessoa não vai embora quando a luz apaga.

- **Tirar a classe `live` de uma peça.** Ela para de se mexer com o mouse e também na tela de toque ([touch-life.web.ts](../src/lib/touch-life.web.ts) procura por essa classe e põe `live-now`).

**Por onde começar:** o teste de rolagem do Início e os de movimento reduzido e de tela de toque em `e2e/areas.spec.ts`, e os "com movimento" em `e2e/web.spec.ts`. Para medir, grave a rolagem na aba Performance do Chrome e procure "Layerize" e "Layout" repetidos.

### Identidade visual

**Do que depende:** das cores de [src/constants/theme.ts](../src/constants/theme.ts), que viram variáveis de CSS em [src/lib/theme-css.ts](../src/lib/theme-css.ts); das classes de [src/global.css](../src/global.css), que só existem na web; e das fontes em `assets/fonts` (TTF no app, WOFF2 na web).

**O que pode mudar e quebrar:**

- **Fonte trocada só num formato.** Trocar um TTF pede gerar o WOFF2 de novo: com `fonttools` e `brotli` no Python, abrir com `TTFont`, pôr `flavor = 'woff2'` e salvar.
- **Atualização do `react-native-web`.** As classes de `global.css` entram pelo truque de [web-class.ts](../src/lib/web-class.ts). Se ele parar de valer, o site abre com o layout do app: navegação e cabeçalho sem forma são o primeiro sinal.
- **Token novo.** Um token que a faixa clara muda precisa valer também no escuro; `theme-css.ts` faz isso sozinho para os que estão em `Tones`.

**Por onde começar:** os prints de `npm run test:web`, em `screenshots/web/`.

### USPolis e JupiterWeb

**Do que depende:** de duas fontes da USP sem contrato de uso, que podem mudar sem aviso, e da lista de disciplinas da frente Disciplinas (`public.disciplines`).

- **USPolis** (`https://www.uspolis.com.br/api/`), o sistema de alocação de salas da Poli: lista de salas (`classrooms/full/`) e ocupações dos próximos 14 dias (`allocations/events`). Quem busca é `private.sync_rooms()`, pelo agendamento `sync-rooms` (no minuto 15 de cada hora, das 6h às 23h de São Paulo), com a extensão `http`. Os dados vão para `public.rooms`, `public.room_occupations` e `public.class_rooms`.
- **JupiterWeb** (`https://uspdigital.usp.br/jupiterweb/`): turmas do semestre de cada disciplina (horários, vagas, teórica e prática, início e fim). Quem busca é a Edge Function `sync-class-sections`, chamada pelo agendamento `sync-class-sections` (a cada 10 minutos, das 3h às 5h50 de São Paulo). Cada rodada lê até 15 disciplinas de `public.disciplines` e de `public.class_rooms`, com 1,5 segundo entre pedidos. Em geral, as que têm turma são lidas de novo a cada 3 dias, e as sem oferecimento a cada 2 semanas. Os dados vão para `public.class_sections`.

As duas migrações estão em `*_create_rooms.sql` e `*_schedule_rooms_sync.sql`; o código da função, em [supabase/functions/sync-class-sections/](../supabase/functions/sync-class-sections/).

**O que pode mudar e quebrar:**

- **USPolis fora do ar ou lento.** Cada pedido espera até 25 segundos. Com erro, nada é apagado: a tela continua com a última cópia e mostra "O USPolis não responde desde ..." quando ela tem mais de 3 horas de atraso, sem contar a madrugada (das 23h às 6h a busca não roda).
- **Formato novo no USPolis.** Nomes de campo (`building`, `name`, `capacity`, `week_day`, `start_time`, `end_time`, `rrule`...) ou a regra de que `week_day` 0 é segunda-feira. Uma resposta vazia ou que não seja uma lista faz a busca parar com erro, sem apagar nada. Um campo renomeado passa sem erro e pode deixar as salas sem ocupação (todas "livres"): confira a tela depois de qualquer aviso de mudança do USPolis.
- **Prédios novos ou renomeados.** Salas fora da lista de prédios da Poli em `private.save_rooms()` só aparecem quando têm ocupação da Poli. Um prédio renomeado no USPolis some da tela até a lista ser corrigida numa migração.
- **JupiterWeb fora do ar.** Erro do servidor (5xx), recusa (403, 429) ou mais de 25 segundos sem resposta encerram a rodada. A disciplina que falhou fica para a noite seguinte; as que não chegaram a ser lidas continuam na fila como estavam e entram na rodada seguinte. Uma página com outro erro (404, por exemplo) adia só aquela disciplina, e a rodada segue.
- **Entre semestres.** O JupiterWeb tira as turmas do semestre que acabou antes de publicar as do próximo. Enquanto nenhuma disciplina tiver turma, as turmas do último semestre publicado ficam guardadas, e a tela mostra o semestre delas. Quando as do semestre novo saem, as disciplinas sem oferecimento perdem as turmas antigas.
- **HTML novo no JupiterWeb.** A leitura ([parse.ts](../supabase/functions/sync-class-sections/parse.ts)) depende dos rótulos "Código da Turma", "Tipo da Turma", "Horário", "Vagas" e da ordem das colunas. Uma mudança faz as turmas virem vazias: a rodada registra "0 disciplinas com turmas" e nada é apagado.
- **Bloqueio pela USP.** As duas fontes podem passar a recusar os servidores do Supabase (HTTP 403 ou 429). O ritmo já é baixo (uma busca por hora no USPolis; no JupiterWeb, um pedido a cada 1,5 segundo, só de madrugada, e 403 ou 429 param a rodada). Se acontecer sempre, diminua ainda mais e não insista.
- **Lista de disciplinas.** A fila é `public.disciplines`, da frente Disciplinas. Se ela parar de atualizar, disciplina nova só entra se o USPolis a tiver. Com a tabela vazia, nenhuma turma é apagada.
- **Edge Function parada ou apagada.** O agendamento continua chamando e registra o HTTP em `private.class_section_sync_log`. A função precisa ser publicada com `verify_jwt` desligado: com ele ligado, todas as chamadas recebem 401. Chamada à mão fora das 3h às 6h, ela não faz nada: a trava está no banco.
- **Rodada cortada.** A Edge Function tem limite de tempo. Se ele mudar e cortar a rodada no meio, o registro fica em "rodada iniciada", com `ok` vazio. O que já foi gravado fica; as disciplinas que não chegaram a ser lidas continuam na fila como estavam. Uma rodada aberta segura as seguintes por 30 minutos. Se isso se repetir, diminua o lote (`batchSize` em `index.ts`).

**Como aparece:** `public.source_checks` com `checked_at` parado (a tela usa essa data), e `ok = false` com o erro em `detail` em `private.room_sync_log` ou `private.class_section_sync_log`. Os registros não copiam trechos das respostas: no USPolis, dizem só o tipo e as chaves do que veio; para ver o conteúdo, repita o pedido fora do banco (`curl` nos endereços acima).

**Por onde começar:**

```sql
select * from private.room_sync_log order by id desc limit 8;
select * from private.class_section_sync_log order by id desc limit 8;
select * from public.source_checks;
select status, start_time, return_message from cron.job_run_details
  where jobid in (select jobid from cron.job where jobname in ('sync-rooms', 'sync-class-sections'))
  order by start_time desc limit 8;
```

Depois, `npx playwright test e2e/rooms.spec.ts`. O teste de leitura do JupiterWeb usa um HTML de exemplo: se o JupiterWeb mudar, salve uma página nova, ajuste `parse.ts` e o exemplo do teste juntos.


### Expo e Expo Router

**Do que depende:** do Expo SDK 58. Ao atualizar o SDK, leia as notas da versão e use `npx expo install --fix` para alinhar as bibliotecas.

**O que pode mudar e quebrar:**

- **Metadados das páginas.** No SDK 58, o HTML estático só recebe título e descrição pela função `generateMetadata` de cada rota. O `<Head>` (em `PageHead`) só muda o título ao navegar dentro do site. A página 404 não chama `generateMetadata`. Se isso mudar, o teste "HTML estático" falha.
- **Rotas tipadas.** O arquivo de tipos das rotas (`.expo/types/router.d.ts`) só é gerado por `npx expo start`, e não pelo build. Rota nova sem esse passo dá erro no `tsc` local. No CI esse arquivo não existe, e o erro não aparece.
- **Armazenamento no celular.** A cópia do cardápio usa `expo-sqlite/kv-store` ([src/lib/storage.ts](../src/lib/storage.ts)). Uma mudança nessa API faz o app abrir sem a cópia, sem erro visível, porque a leitura é protegida por `try/catch`.
- **Saída do build web.** [scripts/prepare-pages.mjs](../scripts/prepare-pages.mjs) copia `+not-found.html` para `404.html` e apaga `_sitemap.html`. Se o Expo mudar o nome desses arquivos, o teste da página 404 falha.

**Por onde começar:** `npx tsc --noEmit`, `npm run lint`, `npm run build:web && npm run test:web` e `npx expo export -p android -p ios`, que confere se os apps ainda compilam.

### Expo Go e celular

**Do que depende:** do Expo Go, o app usado para testar no celular durante o desenvolvimento.

**O que pode mudar e quebrar:** o Expo Go das lojas só abre projetos da versão de SDK mais recente. Quando sair um SDK novo e o celular atualizar o Expo Go, este projeto deixa de abrir nele. A saída é atualizar o SDK ou usar uma *development build* (EAS).

**Ainda não testado num celular de verdade:** a cópia do cardápio e da Agenda, o fuso horário (abaixo) e as abas nativas.

### Datas e fuso horário

**Do que depende:** `todayInSaoPaulo()` em [src/lib/calendar.ts](../src/lib/calendar.ts), usada pelo cardápio e pela Agenda, usa `Intl.DateTimeFormat` com o fuso `America/Sao_Paulo`. O banco e o agendador trabalham em UTC. As datas do cardápio e da Agenda são de dia inteiro, sem hora.

**O que pode mudar e quebrar:** se o motor JavaScript do app (Hermes) não tiver os dados de fuso, "Hoje" passa a seguir o relógio do aparelho. Só faria diferença para quem estiver fora do fuso de São Paulo. Se o Brasil voltar a ter horário de verão, o banco segue em UTC e só os horários do agendador mudam em relação a São Paulo.

**Por onde começar:** no celular, mude o fuso do aparelho e veja se "Hoje" continua certo.

### GitHub Pages e GitHub Actions

**Do que depende:** de dois fluxos em [.github/workflows/](../.github/workflows/): **Verificar**, que roda em todo PR, e **deploy-web**, que publica a cada push na `main`.

**O que pode mudar e quebrar:**

- **Endereço do site.** O site é servido em `/Site_Gremio_FINAL`, configurado em `app.json` (`experiments.baseUrl`). Se o repositório for renomeado ou o site ganhar domínio próprio, mude também a `baseURL` em `playwright.config.ts` e o caminho em `scripts/serve-pages.mjs`. Senão, o site publicado fica sem estilo e com links quebrados.
- **Variáveis do repositório.** O build precisa de `EXPO_PUBLIC_SUPABASE_URL` e `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` em *Settings > Secrets and variables > Actions > Variables*.
- **Versões das ações.** Ações do GitHub antigas são desativadas de tempos em tempos (`actions/upload-pages-artifact@v4`, `actions/deploy-pages@v4`). O fluxo falha com aviso de versão descontinuada.
- **Node.** Os fluxos usam Node 24. Uma versão nova de Expo pode exigir outra.

**Por onde começar:** a aba *Actions* do repositório, no fluxo que falhou. O artefato de prints do **Verificar** mostra como as páginas ficaram.

### Testes (Playwright)

**Do que depende:** de `@playwright/test` e dos navegadores que ele baixa.

**O que pode mudar e quebrar:** atualizar o Playwright sem baixar os navegadores dá erro de navegador não encontrado (`npx playwright install chromium`). Os testes de layout (borda e palavra partida) dependem da fonte e da largura, e uma mudança de fonte ou de texto pode fazê-los falhar com razão.

## Antes de atualizar uma dependência

1. Leia as notas da versão e procure aqui a seção da peça.
2. Atualize num branch próprio, um pacote ou um SDK por PR.
3. Rode `npx tsc --noEmit`, `npm run lint`, `npm run build:web && npm run test:web` e `npx expo export -p android -p ios`.
4. Se a mudança mexer no celular, abra no Expo Go ou numa development build.
5. Se aprendeu algo novo sobre como a peça quebra, acrescente aqui.
