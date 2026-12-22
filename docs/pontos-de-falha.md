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
| O build falha com "Faltam EXPO_PUBLIC_SUPABASE_URL..." | [GitHub Pages e Actions](#github-pages-e-github-actions) (variáveis do repositório) |
| O site publicado fica em branco, sem estilo ou com links quebrados | [GitHub Pages e Actions](#github-pages-e-github-actions) (`baseUrl`) |
| Título ou descrição errados ao compartilhar um link, ou o teste "HTML estático" falha | [Expo e Expo Router](#expo-e-expo-router) (metadados) |
| O `tsc` diz que uma rota "não é atribuível" | [Expo e Expo Router](#expo-e-expo-router) (rotas tipadas) |
| O Expo Go no celular se recusa a abrir o projeto | [Expo Go e celular](#expo-go-e-celular) |
| O teste de "nada passa da borda" ou de "palavra partida" falha | Mudança de layout ou de fonte. Veja os prints no artefato do CI |
| A Agenda diz "Nenhuma data pela frente" | [Datas da Agenda](#datas-da-agenda) (o calendário do ano acabou e o do ano seguinte não entrou) |
| Uma página do guia some, ou o build falha ao gerar as páginas do guia | [Páginas de conteúdo](#páginas-de-conteúdo) |
| Um PDF do Fuja abre com erro, ou um material novo não aparece na tela | [Catálogo do Fuja](#catálogo-do-fuja) |
| Um link ou uma formatação num texto do guia aparece como texto puro | [Páginas de conteúdo](#páginas-de-conteúdo) (Markdown fora do aceito) |
| Salas e grade diz que não conseguiu carregar, ou "O USPolis não responde desde..." | [USPolis e JupiterWeb](#uspolis-e-jupiterweb) |
| O montador ou "Onde é a minha aula" dizem que as turmas ainda não chegaram, ou mostram o semestre passado | [USPolis e JupiterWeb](#uspolis-e-jupiterweb) (JupiterWeb entre semestres ou Edge Function parada) |
| O Supabase CLI tenta recriar tabelas que já existem | [Plataforma Supabase](#plataforma-supabase) (nomes das migrações) |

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
- **O endereço do PDF muda.** O link "Fonte" da tela quebra. Corrija `source_url`.
- **Fuso.** As datas são de dia inteiro e "hoje" é calculado no fuso de São Paulo (`todayInSaoPaulo`). As contas de dia usam o meio-dia UTC, que não muda de dia em nenhum fuso. Se o motor JavaScript do app não tiver os dados de fuso, ver [Datas e fuso horário](#datas-e-fuso-horário).
- **Calendários que leem o `.ics` de outro jeito.** O alarme da véspera (`TRIGGER:-PT15H`) funciona no calendário do iPhone; o Google Agenda ignora alarmes de arquivos importados. Um calendário que não respeite o `UID` duplica os eventos quando o arquivo é importado de novo.
- **Testes presos a 2027.** `e2e/agenda.spec.ts` para o relógio em 20/12/2026 e confere 37 datas no `.ics`. Ao acrescentar ou corrigir datas, atualize esses números.

**Por onde começar:** `select track, min(starts_on), max(ends_on) from public.events group by track;` e `npx playwright test e2e/agenda.spec.ts`.

### USPolis e JupiterWeb

**Do que depende:** de duas fontes da USP sem contrato de uso, que podem mudar sem aviso.

- **USPolis** (`https://www.uspolis.com.br/api/`), o sistema de alocação de salas da Poli: lista de salas (`classrooms/full/`) e ocupações dos próximos 14 dias (`allocations/events`). Quem busca é `private.sync_rooms()`, pelo agendamento `sync-rooms` (no minuto 15 de cada hora, das 6h às 23h de São Paulo), com a extensão `http`. Os dados vão para `public.rooms`, `public.room_occupations` e `public.class_rooms`.
- **JupiterWeb** (`https://uspdigital.usp.br/jupiterweb/`): turmas do semestre de cada disciplina da Poli (horários, vagas, teórica e prática). Quem busca é a Edge Function `sync-class-sections`, chamada pelo agendamento `sync-class-sections` (a cada 15 minutos, das 3h às 5h59 de São Paulo). Cada rodada lê 30 disciplinas, com 1,5 segundo entre pedidos, e cada disciplina é lida de novo a cada 3 dias. Os dados vão para `public.class_sections`.

As duas migrações estão em `*_create_rooms.sql` e `*_schedule_rooms_sync.sql`; o código da função, em [supabase/functions/sync-class-sections/](../supabase/functions/sync-class-sections/).

**O que pode mudar e quebrar:**

- **USPolis fora do ar ou lento.** O pedido espera até 60 segundos. Com erro, nada é apagado: a tela continua com a última cópia e mostra "O USPolis não responde desde ..." quando ela tem mais de 3 horas.
- **Formato novo no USPolis.** Nomes de campo (`building`, `name`, `capacity`, `week_day`, `start_time`, `end_time`, `rrule`...) ou a regra de que `week_day` 0 é segunda-feira. Uma resposta vazia ou que não seja uma lista faz a busca parar com erro, sem apagar nada. Um campo renomeado passa sem erro e pode deixar as salas sem ocupação (todas "livres"): confira a tela depois de qualquer aviso de mudança do USPolis.
- **Prédios novos ou renomeados.** Salas fora da lista de prédios da Poli em `private.save_rooms()` só aparecem quando têm ocupação da Poli. Um prédio renomeado no USPolis some da tela até a lista ser corrigida numa migração.
- **JupiterWeb fora do ar.** Um erro 5xx ou tempo esgotado encerra a rodada; as disciplinas que faltaram voltam para a fila e são lidas na rodada seguinte.
- **Entre semestres.** O JupiterWeb tira as turmas do semestre que acabou antes de publicar as do próximo. Enquanto nenhuma disciplina tiver turma, as turmas do último semestre publicado ficam guardadas, e a tela mostra o semestre delas. Quando as do semestre novo saem, as disciplinas sem oferecimento perdem as turmas antigas.
- **HTML novo no JupiterWeb.** A leitura ([parse.ts](../supabase/functions/sync-class-sections/parse.ts)) depende dos rótulos "Código da Turma", "Tipo da Turma", "Horário", "Vagas" e da ordem das colunas. Uma mudança faz as turmas virem vazias: a rodada registra "0 disciplinas com turmas" e nada é apagado.
- **Bloqueio pela USP.** As duas fontes podem passar a recusar os servidores do Supabase (HTTP 403 ou 429). O ritmo já é baixo (uma busca por hora no USPolis, um pedido a cada 1,5 segundo no JupiterWeb, só de madrugada). Se acontecer, diminua ainda mais e não insista.
- **Edge Function parada ou apagada.** O agendamento continua chamando e registra o HTTP em `private.class_section_sync_log`. A função precisa ser publicada com `verify_jwt` desligado: com ele ligado, todas as chamadas recebem 401.
- **Rodada cortada.** A Edge Function tem limite de tempo. Se ele mudar e cortar a rodada no meio, o registro fica parado em "rodada iniciada", e as disciplinas reservadas que não foram lidas só voltam a ser lidas 3 dias depois (o que já foi gravado fica). Se isso se repetir, diminua o lote (`batchSize` em `index.ts`).

**Como aparece:** `public.source_checks` com `checked_at` parado (a tela usa essa data), e `ok = false` com o erro em `detail` em `private.room_sync_log` ou `private.class_section_sync_log`.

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
