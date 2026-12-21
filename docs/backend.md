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

**O que é:** os textos da aba **Guia**: o guia do ingressante e suas páginas (semana de recepção, documentos, bandejões, salas), cursos e CAs, tradições, extensão, Minerva, parcerias e contato. Por que no banco, e não em arquivos: [decisão 0008](decisoes/0008-conteudo-no-banco.md).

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
```

**Frágil ou pendente:**

- Não há histórico de edições: uma edição errada só se desfaz reescrevendo o texto.
- Apagar uma página que tem páginas abaixo dá erro, de propósito. Mude ou apague primeiro as de baixo.
- Mudar o `slug` de uma página quebra os links antigos para ela, inclusive os de outros textos.

## PDFs do Fuja

**O que é:** os 336 PDFs do Fuja (provas, blocos, simulados e guias), guardados no Supabase Storage. O Markdown de cada um fica no repositório. Por que assim: [decisão 0010](decisoes/0010-fujas-pdf-e-markdown.md). O padrão dos arquivos está em [fujas.md](fujas.md).

**Onde ficam:** no bucket `fujas`, criado pela migração `create_fujas_bucket`, com o mesmo caminho do repositório:

```text
https://pltakuckkespejbqgviw.supabase.co/storage/v1/object/public/fujas/<matéria>/<p2|p3>/<arquivo>.pdf
```

**Quem pode o quê:**

- Qualquer pessoa baixa um PDF pelo endereço dele, sem login.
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

## Catálogo do Fuja

**O que é:** a lista do que existe no Fuja, por matéria e prova (P2 e P3): provas por ano, blocos por assunto, questões avulsas e guias, cada um com o caminho do PDF no bucket `fujas`. A tela do Fuja lê daqui; por isso material novo não exige atualizar o app.

**Por onde passa:**

1. Quem mantém o Fuja põe o PDF na pasta do material e no Storage, roda [scripts/fujas/catalogo.mjs](../scripts/fujas/catalogo.mjs) e aplica o SQL gerado como migração ([passo a passo](fujas.md#material-novo-passo-a-passo)).
2. Site e app leem as duas tabelas numa busca só ([src/lib/fujas.ts](../src/lib/fujas.ts)) e guardam uma cópia no aparelho. A lista abre sem internet; o PDF, não.
3. O endereço do PDF é montado a partir do caminho: `https://pltakuckkespejbqgviw.supabase.co/storage/v1/object/public/fujas/<path>`. Ele só é baixado quando a pessoa toca no link.
4. No build do site, a mesma busca gera um HTML por matéria, com título e descrição ([src/app/fujas/[subject].tsx](../src/app/fujas/[subject].tsx)).

**Tabelas:**

| Tabela | O que guarda | Quem lê | Quem escreve |
|---|---|---|---|
| `public.fuja_subjects` | Matéria: `slug` (o endereço, `/fujas/calculo-2`), nome, código, semestre e ordem | Qualquer pessoa | Só migrações |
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
- Os nomes dos blocos e as ressalvas das provas vêm dos `dados.json`, que estão fora do git (menos os do piloto). O SQL gerado fica no repositório, nas migrações.
- Matéria e semestre vêm do site antigo. Mudar o semestre ou o nome de uma matéria é mudar a lista `SUBJECTS` do script e gerar de novo.

