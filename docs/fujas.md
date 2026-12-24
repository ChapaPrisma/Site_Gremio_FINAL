# Fujas: arquivos, padrão e conversão

O Fuja é o material de estudo para as provas: provas antigas transcritas, com e sem resolução, blocos de questões por assunto, simulados e guias de estudo. Cada material existe em dois formatos, um para pessoas e outro para IAs ([decisão 0010](decisoes/0010-fujas-pdf-e-markdown.md)).

## A regra: todo material tem PDF e Markdown

- **PDF**, para pessoas: é o que se baixa e imprime.
- **Markdown**, para IAs: o mesmo conteúdo em texto, com as fórmulas em LaTeX e as figuras descritas. É o que o fuja agêntico entrega (baixar a coletânea ou ler pelo MCP do Grêmio).

Quando chegar material novo para o Fuja, ele só entra com os dois. Se veio só um, o outro é gerado a partir dele, seguindo este padrão:

| Chegou | O que fazer |
|---|---|
| PDF com a fonte Typst | Converter a fonte com `typst-para-md.mjs`, conferir com o PDF e corrigir à mão o que o conferidor apontar |
| PDF sem a fonte | Escrever à mão o Markdown das resoluções de cada ano e dos guias, olhando o PDF; gerar o resto com `derivar.mjs` |
| Só o Markdown | Gerar o PDF no modelo do Fuja. **Pendente:** o modelo Typst (`fdn.typ`) ainda não está neste repositório e não existe gerador de PDF a partir do Markdown. Até existir, o material fica incompleto e não é publicado |

Os dois arquivos dizem a mesma coisa. Quem corrige um corrige o outro no mesmo PR.

## Onde ficam

```text
fujas/<materia>/<p2|p3>/
  dados.json                         taxonomia, questões, blocos (do site antigo, sem nomes)
  MAT2454-2024-P2_resolucao.md       Markdown, no git
  MAT2454-2024-P2_resolucao.pdf      PDF, fora do git
```

- **Markdown** fica no repositório. Dos `dados.json`, só os do piloto (Cálculo II P2 e Física IV P3) estão no git; os outros 20 estão só na pasta local do material (veja [De onde vem o catálogo](#de-onde-vem-o-catálogo)).
- **PDFs** ficam fora do git ([.gitignore](../.gitignore)), porque os créditos trazem nomes de estudantes (regra de dados pessoais do [CLAUDE.md](../CLAUDE.md#conteúdo)). Eles ficam no Supabase Storage, no bucket `fujas`, onde um arquivo pode ser apagado a pedido de quem aparece nele. Como enviar e trocar: [backend.md](backend.md#pdfs-do-fuja).
- Para conferir um Markdown, o PDF dele precisa estar na mesma pasta, com o nome que o campo `pdf` indica.

O nome do arquivo segue o do PDF: `<código>-<ano>-<prova>_<versão>` nas provas por ano, `<código>-bloco-<assunto>_<versão>` nos blocos, `<código>-<prova>-avulsas_<versão>` no simulado e `<código>-<prova>-guia` nos guias.

## Catálogo: o que a tela mostra

A tela do Fuja (site e app) não lê as pastas nem o Storage: ela lê o catálogo no banco, com uma linha por PDF ([backend.md](backend.md#catálogo-do-fuja)). Por isso material novo aparece sem atualizar o app, mas só depois de entrar no catálogo.

O catálogo é gerado da pasta do material por [scripts/fujas/catalogo.mjs](../scripts/fujas/catalogo.mjs). Ele tira tudo do nome do arquivo e do `dados.json`:

| Arquivo | Na tela |
|---|---|
| `<código>-<ano>-<prova>[-REOF]_<versão>.pdf` | Provas anteriores: o ano (`2024 (reoferecimento)`), ou o `rotulo` do `dados.json` (`2024/2`). Se a prova no `dados.json` é parcial ou reconstruída, a ressalva aparece embaixo |
| `<código>-antigas-<prova>_<versão>.pdf` | Provas anteriores: "Questões antigas" |
| `<código>[-<prova>]-bloco-<assunto>_<versão>.pdf` | Blocos por assunto, com o nome do bloco do `dados.json` (`taxonomia.blocos`), na ordem de lá |
| `<código>-<prova>-avulsas_<versão>.pdf` | Questões avulsas |
| `<código>-<prova>-guia.pdf` | Guia |

Um nome fora desse padrão faz o script parar com erro. Ele também para quando a pasta não tem `dados.json`, quando uma prova não está em `provas` ou quando um bloco não está em `taxonomia.blocos`: sem isso a tela perderia o nome do bloco ou a ressalva da prova sem ninguém ver. As únicas pastas sem `dados.json` são `calculo-4/p2` e `estatistica/p2`, listadas em `WITHOUT_DADOS` no script (não têm prova parcial nem bloco).

### Material novo, passo a passo

1. Ponha o PDF (e o Markdown, pela regra acima) em `<pasta>/<matéria>/<p2|p3>/`, com o nome no padrão. Se for bloco novo, acrescente-o em `taxonomia.blocos` do `dados.json`. Matéria nova também entra na lista `SUBJECTS`, no início do script, com nome, código, semestre e engenharias (a linha cinza da lista); a mudança na lista precisa de migração própria para a tabela `fuja_subjects`.
2. Envie o PDF ao Storage ([backend.md](backend.md#pdfs-do-fuja)).
3. Gere o SQL só da pasta que mudou, como migração:

   ```sh
   node scripts/fujas/catalogo.mjs <pasta> calculo-2/p2 > supabase/migrations/<AAAAMMDDHHMMSS>_fuja_catalog_calculo_2_p2.sql
   ```

4. Se a pasta tem `dados.json`, gere também as questões dela (Raio-X, banco de questões e simulado), numa segunda migração:

   ```sh
   node scripts/fujas/questoes.mjs <pasta> calculo-2/p2 > supabase/migrations/<AAAAMMDDHHMMSS>_fuja_questions_calculo_2_p2.sql
   ```

   O script lê só tópicos, padrões, provas e questões (número, valor, resumo, tópicos, padrões e a página do enunciado e da resolução) e a duração sugerida do simulado (`simulado.duracao`, quando há). Ele não lê nomes de professores nem de quem transcreveu, nem as notas internas de andamento. Para com erro se faltar página, tópico, padrão, resumo ou o PDF de uma prova; o valor da questão pode ser `null` quando a prova não informa, mas o campo `pontos` tem de existir. A prova aponta para os PDFs do catálogo, e o banco recusa uma prova cujo PDF saiu dele. Por isso, quando a mudança tira ou renomeia o PDF de uma prova com questões, junte os dois SQL num arquivo só, o do catálogo primeiro: a checagem fica para o fim da transação.
5. Aplique as migrações uma a uma, cada pasta numa migração (um SQL grande demais não passa pelas ferramentas), como qualquer outra do projeto (seção Supabase do [CLAUDE.md](../CLAUDE.md#supabase)) e abra o PR com ela.
6. Rode a consulta de conferência do [backend.md](backend.md#catálogo-do-fuja): catálogo e Storage têm de bater.

Para cada pasta gerada, o SQL apaga o que o catálogo tinha dela e insere de novo. Assim, PDF renomeado ou removido também sai do catálogo, e as outras matérias não mudam. Rodar de novo o mesmo SQL não muda nada.

**Tirar material:**

- **Uma prova inteira** (por exemplo, a P2 de uma matéria): apague a pasta, passe-a aos dois scripts do mesmo jeito (`calculo-2/p2`) e eles geram só o `delete` dela, com um aviso. Junte os dois SQL numa migração só: sem a parte das questões, o banco recusa apagar os PDFs que as provas usam.
- **Uma matéria inteira:** faça o mesmo com as duas provas. A tela esconde matéria sem PDF, mas a linha dela continua em `fuja_subjects`; para apagá-la, escreva à mão uma migração com `delete from public.fuja_subjects where slug = '...'` e tire a matéria de `SUBJECTS`.

### De onde vem o catálogo

`<pasta>` é a pasta com todos os PDFs e os `dados.json`. **Sem ela não dá para gerar o catálogo**: o script precisa dos PDFs para medir o tamanho e dos `dados.json` para os nomes dos blocos e as ressalvas das provas. Baixar os PDFs do Storage não basta, porque os `dados.json` não estão lá.

Hoje a pasta inteira só existe no computador de quem fez a migração (`Site_Gremio_FINAL/fujas`). Os `dados.json` não foram para o git porque não estão limpos: trazem anotações internas de trabalho (`status`) e, em `mecanica-fluidos-1/p2`, nomes de professores (em `taxonomia.materiais_base` e em `topicos[].material`), o que a regra de nomes do repositório não permite. Para versioná-los, alguém precisa tirar os nomes antes. [A PREENCHER: onde a pasta do Fuja fica guardada para quem mantiver o material depois]

## O padrão do Markdown

### Cabeçalho

```yaml
---
arquivo: 4323204-2024-P3_resolucao        # nome do arquivo, sem extensão
pdf: 4323204-2024-P3_resolucao.pdf        # o PDF correspondente
materia: Física IV
codigo: "4323204"                         # entre aspas quando só tem algarismos
prova: P3
conjunto: prova                           # prova | bloco | avulsas | guia | antigas
versao: resolucao                         # enunciado | resolucao | guia
ano: 2024                                 # só nas provas por ano
em_revisao: true                          # repete a faixa "Resolução em revisão" do PDF
questoes: [4323204-2024-P3-Q1, 4323204-2024-P3-Q2, 4323204-2024-P3-Q3]
---
```

### Corpo

```markdown
# Física IV · 4323204 · P3 2024 · Resolução

> **Resolução em revisão.** Ainda não foi conferida por um segundo revisor e pode conter erros.

Parágrafo de introdução do PDF (data, formato da prova, de onde veio o enunciado).

<!-- página 1 -->
## Questão 1 · 3,0 pontos

<!-- questao: 4323204-2024-P3-Q1 -->

**Tópicos:** Poços finitos · Condições de contorno

### Enunciado

Texto, com itens **(a)** (1,0 ponto) ... e alternativas em lista: - **a)** ...

### Resolução · padrão P-CONTORNO

**Ideia-chave.** ...

Passos da resolução.

**Resposta.** ...

**Armadilha.** ...

**Checagem.** ...

## Origem

Prova original: arquivo compartilhado por alunos no Polishare. ...
```

- **Avisos:** no enunciado, `> Versão para treinar: ...` no lugar da faixa de revisão.
- **Página:** `<!-- página N -->` antes de cada questão, com a página do PDF em que ela começa. Serve para citar o PDF.
- **Questão:** o marcador `<!-- questao: ID -->` leva o id que o `dados.json` usa. Nos blocos e no simulado, `**Origem:**` diz de que prova a questão veio, com o rótulo do PDF.
- **Nota do transcritor:** `**Nota do transcritor.**` onde o PDF tem "N. do T.".
- **Fórmulas:** LaTeX entre `$...$` (no texto) e `$$...$$` (em destaque). Palavras com `\text{}`.
- **Figuras:** `> **Figura.** descrição do que se vê.` Se a figura tem texto impresso no PDF (não dentro de uma imagem), ele vai entre aspas: `Rótulos: "..."` e `Legenda: "..."`. Num enunciado, a descrição não entrega a resposta.
- **`## Origem`:** o aviso de origem do PDF, quando houver (as P3 têm).
- **Guias:** seções `## Escopo · ...`, cada uma depois de `<!-- página N -->`; cartões em `###`; armadilhas como `**Armadilha — Título.** texto`.
- **Fica de fora:** marca, cabeçalho e rodapé de página, QR code, contato da chapa e créditos com nomes. Onde o PDF credita a chapa por uma resolução, escreva "do Grêmio".

## Scripts

Estão em [scripts/fujas/](../scripts/fujas/). Precisam do Node e do `pdftotext` (pacote poppler) no PATH.

| Script | O que faz |
|---|---|
| `typst-para-md.mjs <pasta da fonte> <pasta do fuja>` | Converte `prova.typ` (modelo `fdn.typ`) num rascunho do Markdown de resolução por ano, com as páginas tiradas do PDF publicado. Avisa o que não reconheceu; figuras saem como `[DESCREVER: ...]` |
| `derivar.mjs <pasta do fuja>` | A partir das resoluções por ano, gera os enunciados, os blocos e o simulado. A composição dos blocos vem do `dados.json` ou, se ele não tiver, do próprio PDF do bloco |
| `conferir.mjs [pastas ou arquivos]` | Confere estrutura e conteúdo de cada Markdown contra o PDF. Sai com erro se algo não bate |

Ordem: converter ou escrever as resoluções por ano e o guia → `derivar.mjs` → `conferir.mjs` → corrigir → segunda leitura.

### O que o conferidor pega e o que não pega

Ele compara o Markdown com o texto do PDF, sem marca, rodapé e créditos, contando **letras, algarismos e sinais** (`− + = < > ≤ ≥ √ ∫ ⟂ ′`, entre outros). Uma palavra a mais ou a menos, um número trocado, um sinal de menos perdido ou um `≤` virando `<` aparecem na diferença. Também confere a estrutura: cabeçalho, marcadores de página e de questão, `## Origem` nas P3 e enunciado sem resolução.

**Não pega troca de ordem:** como conta caracteres, não vê um expoente trocado de lugar (`x^2 y^3` por `x^3 y^2`) nem duas frases invertidas. Por isso, depois que ele passa, alguém lê o Markdown ao lado do PDF. Na conversão a partir do Typst, o risco é menor, porque as fórmulas saem da fonte e não de digitação.

A fonte Typst pode ser mais velha que o PDF publicado: o PDF manda. Quando o conferidor aponta diferença num arquivo convertido, a correção vem do PDF.

## Fuja oculto

Desde 2026-12-23, por decisão de quem coordena o projeto, o Fuja está pronto mas **oculto**. A chave é `SHOW_FUJAS`, em [src/constants/flags.ts](../src/constants/flags.ts). Com ela em `false`:

- some a aba, no site e no app, o passo "Estude pelas provas antigas" do Manual do bixo e a linha "Fujas" em Funcionalidades;
- `/fujas` e tudo abaixo dele mostram "Página não encontrada", e o build não gera as páginas das matérias;
- os testes do Fuja são pulados e entra no lugar o `e2e/fujas-ocultos.spec.ts`.

**Os PDFs estão fechados.** Os 336 ainda trazem a marca e o contato da chapa, e alguns têm nomes de estudantes. Por isso, desde 2026-12-23 o bucket `fujas` não tem mais leitura pública ([migração](../supabase/migrations/20261224001911_close_fujas_bucket.sql)): nenhum arquivo foi apagado, mas o link não abre. As tabelas do Fuja, que não citam a chapa, continuam com leitura pública.

**Para voltar:**

1. Gere os PDFs de novo sem a marca, o contato e o QR code da chapa e sem nomes de estudantes, e troque os arquivos no bucket.
2. Reabra o bucket com uma migração (`public = true`).
3. Troque `SHOW_FUJAS` para `true`.
4. Se quiser, devolva a menção ao Fuja nas descrições de [src/app/index.tsx](../src/app/index.tsx) e [src/app/guide/first-steps.tsx](../src/app/guide/first-steps.tsx), e nos textos de apoio acadêmico (página Projetos do Grêmio) e do guia do ingressante.
5. Gere o site de novo e rode os testes.

## Para depois: o fuja agêntico

Decidido em 2026-12-20: o fuja comum (PDFs para baixar e a tela) vem primeiro, e o fuja agêntico fica para depois. O que falta dele:

- **Converter as outras 20 matérias para Markdown.** O piloto (Física IV P3 e Cálculo II P2) fixou o padrão. Na P2, quase tudo tem a fonte Typst e sai pelo `typst-para-md.mjs`. Na P3, as resoluções e os guias são escritos à mão. Enquanto isso, essas matérias têm só o PDF, uma exceção à regra acima.
- **Entregar o Markdown para as IAs**, de dois jeitos: baixar a coletânea de uma matéria, ou ler pelo MCP do Grêmio (servidor que a IA da pessoa consulta, usando os tokens dela).
- **Decidir de onde o app e o MCP leem o Markdown**: arquivos publicados com o site ou cópia no Storage.
- **Gerar PDF a partir do Markdown**, para o material que chegar só em Markdown. Para isso, o modelo Typst (`fdn.typ`) precisa entrar no repositório.
- **Rodar a conferência na CI.** Hoje ela precisa dos PDFs no computador.

