# Como contribuir

Com IA, escrever código ficou rápido. O que continua lento é entender o que mudou e por quê. Estas regras existem para que o histórico do projeto continue legível, mesmo com muitas mudanças por dia e mesmo para quem chegar depois.

## Quando abrir um pull request

**Toda mudança entra por pull request (PR), sem exceção** ([decisão 0007](docs/decisoes/0007-tudo-por-pr.md)). O GitHub recusa push direto na `main`.

Para uma mudança muito pequena (erro de digitação, link quebrado, ajuste de texto que não muda layout nem comportamento), o resumo pode ter uma linha em **O quê**, com "não se aplica" nas outras seções.

**Revisão:** por enquanto ninguém revisa os PRs, e quem abre faz o merge. O PR serve como registro do que mudou. Isso pode mudar quando houver uma equipe.

## Um PR, uma intenção

Cada PR resolve uma coisa só. Se o resumo precisa de um "e também…", são dois PRs.

Prefira PRs pequenos. Se o diff não dá para entender em uns dez minutos, divida. Quando um PR grande for inevitável (a estrutura inicial do projeto, por exemplo), explique no resumo por que ele não foi dividido.

## Páginas e interface

Antes de dar uma página como pronta, rode a skill `anti-slop` e corrija o que ela apontar. Ela funciona junto com as regras de UI e texto do CLAUDE.md. Como instalar e usar: [docs/design/anti-slop.md](docs/design/anti-slop.md).

Rode também `npm run build:web` e `npm run test:web` e olhe os prints das páginas: o teste pega erro e conteúdo que passa da tela, mas não diz se a página ficou boa.

## Fujas

Material do Fuja entra com o PDF e o Markdown, conferidos um contra o outro por `node scripts/fujas/conferir.mjs`. Se chegou só um dos dois, o outro é gerado a partir dele. O padrão e os scripts estão em [docs/fujas.md](docs/fujas.md).

## Skills e plugins

Só use skills e plugins de agente que estejam aprovados em [docs/skills-aprovadas.md](docs/skills-aprovadas.md). Para usar um novo, leia-o inteiro e registre-o lá num PR, seguindo o passo a passo da página.

## Branches

`tipo/descricao-curta`, em inglês:

| Tipo | Quando usar |
|---|---|
| `feat/` | Algo novo no site |
| `fix/` | Correção de algo que estava errado |
| `docs/` | Documentação |
| `refactor/` | Reorganiza código sem mudar o que o site faz |
| `chore/` | Configuração, dependências, ferramentas |

Exemplos: `feat/events-page`, `fix/mobile-menu`.

## Commits

Em português, curtos, dizendo o que muda: "Adiciona página de eventos", "Corrige menu no celular".

## O resumo do PR

O template em [.github/pull_request_template.md](.github/pull_request_template.md) já vem preenchido com as seções. **Escreva para um dev que não acompanhou a conversa**: ele deve entender a mudança em dois minutos. Conte o efeito, não o código linha por linha; detalhe técnico só quando ajuda a entender.

O título do PR, em português, diz o efeito da mudança: "Página de eventos com filtro por mês", e não "Cria EventsPage.tsx".

| Seção | O que vai nela |
|---|---|
| **O quê** | A mudança em uma ou duas frases. |
| **Por quê** | O problema ou pedido que levou a ela. |
| **Decisões** | As escolhas que importam e a alternativa descartada. Marque com *(decidido por humano)* as que uma pessoa tomou. Sem a marca, a escolha foi feita durante a implementação. |
| **Como verificar** | Passos para ver funcionando; prints de antes e depois quando o efeito é visual. |
| **Entrega** | O checklist do que foi conferido antes do PR: checagens, prints, celular, acessibilidade, dados e segredos. Fica só o que se aplica. |
| **Fora do escopo e riscos** | O que ficou para depois e o que pode quebrar. |
| **App** | Como a mudança fica no app: o que facilita e o que vai exigir retrabalho. A linha da funcionalidade no [tracker](docs/app.md#tracker) é atualizada. |
| **Changelog** | A linha adicionada ao CHANGELOG.md. |

## Changelog

Todo PR com efeito visível no site, ou relevante para quem mantém o projeto, adiciona uma linha ao [CHANGELOG.md](CHANGELOG.md), sob a data do merge (crie a data se ela ainda não existir). As mudanças muito pequenas não entram.

A linha é escrita para quem usa ou mantém o site e termina com o número do PR:

```
- Página de eventos, com filtro por mês (#12)
```

## Registro de decisões

Quando uma decisão é do tipo que alguém vai perguntar daqui a um ano "por que é assim?" (tecnologia, hospedagem, organização do projeto, uma convenção), ela ganha uma nota em [docs/decisoes/](docs/decisoes/). Detalhes de um PR só ficam na seção **Decisões** dele.

Se um PR toma ou muda uma decisão registrada, ele cria ou atualiza a nota e põe o link no resumo.
