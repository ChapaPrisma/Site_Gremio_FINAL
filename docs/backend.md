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
