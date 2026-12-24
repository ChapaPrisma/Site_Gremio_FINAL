# Site do Grêmio Politécnico

Site do Grêmio Politécnico da USP.

> **Em construção.** No ar em https://chapaprisma.github.io/Site_Gremio_FINAL/. Um único código em Expo (React Native) gera o site e, depois, os apps de iOS e Android; o backend é o Supabase ([decisão 0006](docs/decisoes/0006-stack.md)).

## Quem mantém

| Gestão | Responsáveis | Contato |
|---|---|---|
| *a preencher* | *Diretoria de TECH* | *a preencher: e-mail institucional do Grêmio* |

### Serviços e acessos

Tudo de que o site depende fora deste repositório. Sem esta lista, a próxima gestão perde o acesso.

| Serviço | Para quê | Quem tem acesso |
|---|---|---|
| GitHub (`ChapaPrisma/Site_Gremio_FINAL`) | Código e histórico | *a preencher* |
| Supabase (projeto `site-gremio`, organização "site do grêmio-adms-contas") | Banco de dados, login, arquivos e funções do servidor | *a preencher* |
| GitHub Pages (neste repositório) | Hospedagem do site, publicado pelo GitHub Actions | Quem administra o repositório |
| Expo / EAS | Compilar e publicar os apps (ainda não criado) | *a preencher* |
| Domínio | *a definir* | *a preencher* |
| Google Cloud (login com Google) | Credenciais do login; deve ficar numa conta institucional do Grêmio, com pelo menos 2 administradores | *a preencher* |

### Passagem de gestão

Quando o site mudar de mãos:

1. Transferir o acesso de administrador de cada serviço da tabela acima.
2. Atualizar as tabelas desta seção.
3. Ler o [CHANGELOG.md](CHANGELOG.md) e o [registro de decisões](docs/decisoes/) para entender o estado do projeto.
4. Revisar o [CLAUDE.md](CLAUDE.md), para que os agentes de IA trabalhem com o contexto atual.

## Rodar localmente

Precisa de [Node.js](https://nodejs.org/) 24 ou mais novo.

> Não clone o repositório dentro do OneDrive, Dropbox ou Google Drive: a pasta `node_modules` tem dezenas de milhares de arquivos, e a sincronização trava a instalação.

1. Instale as dependências:
   ```sh
   npm install
   ```
2. Crie um arquivo `.env.local` na raiz, com a URL e a chave publicável do Supabase. Elas ficam no painel do Supabase, em Project Settings > API Keys, ou com quem mantém o projeto. O arquivo não vai para o Git.
   ```sh
   EXPO_PUBLIC_SUPABASE_URL=https://<projeto>.supabase.co
   EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
   ```
3. Rode:
   ```sh
   npx expo start
   ```
   - **Site:** aperte `w` para abrir no navegador.
   - **Celular:** instale o app **Expo Go** e leia o QR code (no iPhone, pela câmera). O celular precisa estar no mesmo Wi-Fi; se não estiver, use `npx expo start --tunnel`.

Antes de abrir um PR, rode as checagens:

```sh
npx tsc --noEmit
npx expo lint
npm run build:web                    # gera o site em dist/
npm run test:web                     # abre o site num navegador e confere as páginas
```

Para ver o site com os textos e as tabelas que ainda não estão em produção, rode `npm run preview` e abra http://localhost:4300/Site_Gremio_FINAL/. O banco de mentira roda no seu computador e não grava nada em lugar nenhum.

Na primeira vez, baixe o navegador dos testes com `npx playwright install chromium`. Os testes conferem título, descrição e um único h1 por página, erros no console, a página 404 e se algo passa da borda da tela em 375, 1024 e 1440 px. Os prints ficam em `screenshots/web/`. As mesmas checagens rodam em todo PR, no GitHub Actions ([check.yml](.github/workflows/check.yml)), e os prints ficam como artefato da execução.

## Publicar

- **Site:** todo merge na `main` dispara o GitHub Actions ([.github/workflows/deploy-web.yml](.github/workflows/deploy-web.yml)), que gera o site com `npm run build:web` (o export do Expo mais um ajuste para o GitHub Pages, como a página 404) e publica no GitHub Pages. A URL e a chave publicável do Supabase vêm das variáveis do repositório (Settings > Secrets and variables > Actions > Variables).
- **Apps:** ainda não publicados. Serão compilados pelo EAS (ver [docs/app.md](docs/app.md)).
- **Banco de dados:** toda mudança é uma migração em `supabase/migrations/`, aplicada no Supabase e versionada aqui.

## Estrutura

```
src/app/                           as telas; cada arquivo é uma rota (ex.: features.tsx → /features)
src/components/                    componentes; arquivos .web.tsx são a versão só da web
src/lib/                           acesso a dados e lógica que site e app compartilham
src/constants/theme.ts             cores, fontes e espaçamentos (tokens)
assets/                            ícones e imagens
supabase/migrations/               o SQL de cada mudança no banco, em ordem
scripts/                           scripts do build, como o ajuste da pasta dist/ para o GitHub Pages
.github/workflows/                 publicação do site e checagens de cada PR
e2e/                               testes do site num navegador (Playwright)
README.md                          este arquivo
CLAUDE.md                          instruções para agentes de IA
CONTRIBUTING.md                    como contribuir: branches, commits e pull requests
CHANGELOG.md                       o que mudou no site, por data
docs/escopo.md                     as funcionalidades pensadas para o site
docs/app.md                        a transição do site para app: princípios e tracker
docs/backend.md                    o que existe no Supabase, de onde vêm os dados e como conferir
docs/pontos-de-falha.md            o que pode quebrar quando algo muda, e por onde começar a investigar
docs/seguranca/                    cuidados de segurança, como o login com Google
docs/decisoes/                     registro de decisões: o que foi decidido e por quê
docs/design/                       guias de design, como o da skill anti-slop
docs/skills-aprovadas.md           as skills e plugins de agente que podem ser usados, e como aprovar um novo
.claude/skills/                    skills do Claude Code do projeto (ver docs/design/anti-slop.md)
.github/pull_request_template.md   o resumo que todo pull request preenche
```

## Convenções

- Código (nomes de variáveis, funções, arquivos, classes e rotas) em **inglês**.
- Comentários, commits, pull requests, documentação e conteúdo do site em **português**.

## Como contribuir

Leia o [CONTRIBUTING.md](CONTRIBUTING.md). Em resumo: toda mudança entra por pull request, com um resumo que qualquer dev entenda sem ler o código, e com uma linha no changelog.
