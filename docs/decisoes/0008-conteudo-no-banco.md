# 0008. Textos das páginas de conteúdo ficam no banco, em Markdown

- **Data:** 2026-12-18
- **Situação:** Em vigor
- **Decidido por:** proposta do Claude na implementação, confirmada pelo usuário em 2026-12-18 depois de comparar com os arquivos no repositório.

## Contexto

O guia do ingressante, as tradições, o contato e as outras páginas de conteúdo do [escopo](../escopo.md#1-conteúdo) são textos que mudam de vez em quando. Quem os escreve nem sempre é da Tech: a introdução de cada curso, por exemplo, depende de cada CA. O app deve ler a mesma fonte do site ([princípios do app](../app.md#princípios-para-toda-implementação)), funcionar sem internet no que se consulta na rua e não precisar de versão nova a cada mudança de texto.

## Decisão

- Os textos ficam na tabela `public.pages` do Supabase, em **Markdown** num subconjunto pequeno (seções, listas, negrito, links), lido por `src/lib/markdown.ts`.
- As páginas formam uma árvore (`parent_slug`), e a aba **Guia** mostra a primeira camada.
- Site e app buscam todas as páginas de uma vez e guardam uma cópia no aparelho.
- Por enquanto, a Tech edita pelo painel do Supabase. Com o login, cada entidade passa a editar as suas páginas, por permissões no banco ([decisão 0004](0004-modelo-de-acesso.md)).

## Alternativas descartadas

- **Arquivos Markdown no repositório:** mais simples hoje, com histórico e revisão por PR, e com o texto no HTML do site. Mas cada mudança de texto precisaria de um PR e, no app, de uma versão nova ou de uma atualização remota (EAS Update) feita pela Tech, e quem não é da Tech não conseguiria editar sem acesso ao repositório inteiro. Com o login, o conteúdo teria de migrar para o banco de qualquer jeito.
- **Biblioteca pronta de Markdown:** as que funcionam no site e no app são grandes e pouco mantidas. O subconjunto próprio tem cerca de 100 linhas e testes, e não aceita links que rodem código.
- **Dados embutidos no build (*loaders* do Expo Router):** o texto iria para o HTML, mas o app teria de buscar os dados no servidor do site, e eles ficariam congelados até o build seguinte.

## Consequências

- Mudar um texto não exige PR nem versão nova do app: vale na hora para todo mundo.
- O banco não guarda o histórico das edições. Ao contrário do repositório, não há como ver quem mudou o quê nem o texto anterior, e uma edição errada só se desfaz reescrevendo o texto. Se isso fizer falta, uma tabela de versões preenchida automaticamente resolve.
- O HTML de cada página do guia leva título e descrição, gerados no build, mas não o texto, que chega do banco depois de abrir. O Google lê o texto ao executar a página, mas outros buscadores e as prévias de link ficam só com o resumo. Isso diverge do que a [decisão 0006](0006-stack.md) previa para as páginas em geral.
- Uma página criada no banco abre no site e no app na hora, e ganha HTML próprio no build seguinte, a cada merge na `main`. Até lá, o endereço responde com o código 404, embora mostre a página.
- O build do site depende do Supabase: se o banco estiver fora do ar, o build falha.
