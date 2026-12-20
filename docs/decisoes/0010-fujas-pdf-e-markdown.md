# 0010. Todo material do Fuja tem PDF e Markdown

- **Data:** 2026-12-19
- **Situação:** Em vigor
- **Decidido por:** a regra do PDF e do Markdown, humano. Onde cada arquivo fica foi proposta do Claude, confirmada pelo usuário em 2026-12-20 ao autorizar o envio dos PDFs ao Storage.

## Contexto

O Fuja tem duas formas no [escopo](../escopo.md): o fuja comum, para ler, e o agêntico, para estudar com a própria IA (baixar a coletânea ou usar o MCP do Grêmio). Uma IA lê mal um PDF de matemática: o texto extraído perde índices, frações e a ordem das fórmulas. Uma pessoa, por outro lado, quer o PDF diagramado para baixar e imprimir.

## Decisão

**Regra (decidido por humano):** todo material do Fuja existe em dois formatos, o PDF para pessoas e o Markdown otimizado para IAs. Material novo só entra com os dois; se chegar um só, o outro é gerado a partir dele, seguindo o padrão de [docs/fujas.md](../fujas.md).

**Onde ficam:**

- O Markdown e os metadados (`dados.json`) ficam no repositório, em `fujas/<matéria>/<prova>/`. Mudança passa por PR, tem histórico e é conferida contra o PDF por script.
- Os PDFs ficam no Supabase Storage, fora do git. Os créditos trazem nomes de estudantes, e o [CLAUDE.md](../../CLAUDE.md#conteúdo) não admite dados pessoais no repositório; no Storage, um arquivo pode ser apagado a pedido.

## Alternativas consideradas

- **PDFs no repositório, publicados com o site no GitHub Pages:** sem custo e sem cota, mas põe os nomes no histórico do git, de onde não saem, e deixa o repositório 165 MB mais pesado.
- **PDFs sem os créditos:** resolveria os nomes, mas exige gerar os PDFs de novo, e só 35 dos 176 materiais (provas e blocos da P2) têm a fonte Typst.
- **Markdown no banco, como os textos das páginas ([decisão 0008](0008-conteudo-no-banco.md)):** o Fuja é material revisado e conferido contra o PDF, e muda pouco; no repositório, cada mudança tem revisão e histórico, o que o banco não dá.

## Consequências

- Os 336 PDFs ocupam cerca de 165 MB, 17% do 1 GB de Storage do plano gratuito do Supabase. A cota que pode apertar é a de tráfego (5 GB por mês sem cache e 5 GB com cache, divididos entre todos os projetos da organização). Passar dela restringe todos os projetos, inclusive o cardápio e o guia.
- Para conferir um Markdown, quem trabalha precisa baixar os PDFs para a pasta dele.
- Ainda não existe gerador de PDF a partir do Markdown; até existir, material que chegar só em Markdown não é publicado.
- Ainda falta decidir como o app e o MCP leem o Markdown (arquivos publicados com o site ou cópia no Storage).
