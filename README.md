# Site do Grêmio Politécnico

Site do Grêmio Politécnico da USP.

> **Em construção.** A tecnologia e a hospedagem ainda não foram definidas. As seções marcadas como *a definir* serão preenchidas conforme as decisões forem tomadas e registradas em [docs/decisoes/](docs/decisoes/).

## Quem mantém

| Gestão | Responsáveis | Contato |
|---|---|---|
| *Prisma* | *Diretoria de TECH* | *11941122488* |

### Serviços e acessos

Tudo de que o site depende fora deste repositório. Sem esta lista, a próxima gestão perde o acesso.

| Serviço | Para quê | Quem tem acesso |
|---|---|---|
| GitHub (`ChapaPrisma/Site_Gremio_FINAL`) | Código e histórico | *a preencher* |
| Hospedagem | *a definir* | *a preencher* |
| Domínio | *a definir* | *a preencher* |
| Google Cloud (login com Google) | Credenciais do login; deve ficar numa conta institucional do Grêmio, com pelo menos 2 administradores | *a preencher* |

### Passagem de gestão

Quando o site mudar de mãos:

1. Transferir o acesso de administrador de cada serviço da tabela acima.
2. Atualizar as tabelas desta seção.
3. Ler o [CHANGELOG.md](CHANGELOG.md) e o [registro de decisões](docs/decisoes/) para entender o estado do projeto.
4. Revisar o [CLAUDE.md](CLAUDE.md), para que os agentes de IA trabalhem com o contexto atual.

## Rodar localmente

*A definir com a tecnologia.*

## Publicar

*A definir com a hospedagem.*

## Estrutura

```
README.md                          este arquivo
CLAUDE.md                          instruções para agentes de IA
CONTRIBUTING.md                    como contribuir: branches, commits e pull requests
CHANGELOG.md                       o que mudou no site, por data
docs/escopo.md                     as funcionalidades pensadas para o site
docs/app.md                        a transição do site para app: princípios e tracker
docs/seguranca/                    cuidados de segurança, como o login com Google
docs/decisoes/                     registro de decisões: o que foi decidido e por quê
docs/design/                       guias de design, como o da skill anti-slop
.claude/skills/                    skills do Claude Code do projeto (ver docs/design/anti-slop.md)
.github/pull_request_template.md   o resumo que todo pull request preenche
```

## Convenções

- Código (nomes de variáveis, funções, arquivos e classes) em **inglês**.
- Comentários, commits, pull requests, documentação e conteúdo do site em **português**.

## Como contribuir

Leia o [CONTRIBUTING.md](CONTRIBUTING.md). Em resumo: toda mudança que não seja muito pequena entra por pull request, com um resumo que qualquer dev entenda sem ler o código, e com uma linha no changelog.
