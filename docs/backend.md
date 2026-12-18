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
