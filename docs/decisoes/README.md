# Registro de decisões

Uma nota curta por decisão: o que foi decidido, por quê e o que muda por causa disso. Serve para que "por que é assim?" tenha resposta mesmo depois que quem decidiu já tiver saído.

## Quando registrar

Quando é uma decisão que alguém vai querer entender ou rediscutir depois: tecnologia, hospedagem, organização do projeto, convenções. Detalhes de implementação ficam na seção **Decisões** do pull request.

Uma decisão registrada não se apaga. Se ela mudar, crie uma nota nova e marque a antiga como **substituída**, com o link da nova.

## Decisões

| Nº | Decisão | Data | Situação |
|---|---|---|---|
| [0001](0001-comecar-do-zero.md) | Começar o site do zero | 2026-12-17 | Substituída pela 0016 |
| [0002](0002-idioma-do-codigo.md) | Código em inglês, comentários em português | 2026-12-17 | Em vigor |
| [0003](0003-fluxo-de-contribuicao.md) | Fluxo de contribuição: PRs sem revisão obrigatória e changelog desde o início | 2026-12-17 | Em vigor, exceto o item substituído pela 0007 |
| [0004](0004-modelo-de-acesso.md) | Modelo de acesso: login opcional, qualquer conta Google e papéis por entidade | 2026-12-17 | Em vigor |
| [0005](0005-site-vira-app.md) | O site vai virar um app | 2026-12-17 | Em vigor |
| [0006](0006-stack.md) | Stack: Expo (React Native) e Supabase, num código só para site e apps | 2026-12-18 | Em vigor |
| [0007](0007-tudo-por-pr.md) | Toda mudança entra por pull request, sem exceção | 2026-12-18 | Em vigor |
| [0008](0008-conteudo-no-banco.md) | Textos das páginas de conteúdo ficam no banco, em Markdown | 2026-12-18 | Em vigor |
| [0009](0009-material-do-fuja-reaproveitado.md) | Material do Fuja do site antigo é reaproveitado | 2026-12-19 | Em vigor |
| [0010](0010-fujas-pdf-e-markdown.md) | Todo material do Fuja tem PDF e Markdown | 2026-12-19 | Em vigor |
| [0011](0011-identidade-minerva.md) | A Minerva rege o site; azulejos, personagens e jogos entram onde têm uso | 2026-12-24 | Em vigor |
| [0012](0012-campus-em-3d.md) | Three.js só na página do campus em 3D | 2026-12-24 | Em vigor |
| [0013](0013-areas-por-publico.md) | O site por público: Início do Grêmio, área do aluno e área do Grêmio | 2026-12-24 | Em vigor |
| [0014](0014-movimento-com-gsap.md) | Movimento: CSS nas cenas e GSAP na rolagem, só na web | 2026-12-24 | Substituída em parte pela 0015 (a rolagem) |
| [0015](0015-rolagem-em-css.md) | Rolagem animada em CSS puro, sem GSAP nem rolagem suave por JavaScript | 2026-12-24 | Em vigor |
| [0016](0016-site-antigo-vira-base.md) | O site antigo é a base do conteúdo e das funcionalidades | 2026-12-24 | Em vigor |

## Modelo

Copie para `NNNN-titulo-curto.md`, com o próximo número livre:

```markdown
# NNNN. Título da decisão

- **Data:** AAAA-MM-DD
- **Situação:** Em vigor | Substituída por [NNNN](NNNN-....md)
- **Decidido por:** quem decidiu

## Contexto

O que estava acontecendo e qual pergunta precisava de resposta.

## Decisão

O que foi decidido.

## Consequências

O que muda por causa disso, inclusive o que fica mais difícil.
```
