# CLAUDE.md

Site do Grêmio Politécnico da USP. O site antigo (repositório `Site_gremio_poli`) é a base do conteúdo e das funcionalidades, mas código e visual são novos, e fato vindo de lá entra com `[A CONFERIR: ...]` ([decisão 0016](docs/decisoes/0016-site-antigo-vira-base.md)). O que veio e o que falta: [docs/migracao.md](docs/migracao.md).

**Simplicidade primeiro.** Entre dois jeitos que resolvem, use o mais simples: menos peças, menos dependências, menos código. Problema fica mais fácil de rastrear, erro aparece menos e o site fica mais leve. Antes de cada escolha, pergunte se há um jeito tão bom quanto e mais simples.

## Estado atual

Atualize esta seção quando algo mudar.

- **Stack:** Expo SDK 58 (React Native, Expo Router, TypeScript) e Supabase ([decisão 0006](docs/decisoes/0006-stack.md)). Site em GitHub Pages; apps ainda não publicados.
- **Identidade visual:** a Minerva do Grêmio, em azul, branco e amarelo ([decisão 0011](docs/decisoes/0011-identidade-minerva.md)). Leia [DESIGN.md](DESIGN.md) antes de mexer numa tela e [PRODUCT.md](PRODUCT.md) para saber para quem ela é.
- **Login:** aguardando as credenciais do Google (ver [login-google.md](docs/seguranca/login-google.md)).

## Comandos

```sh
npm install                 # dependências
npx expo start              # servidor de desenvolvimento (w abre o site; QR code abre no Expo Go)
npx expo install <pacote>   # SEMPRE no lugar de npm install <pacote>: escolhe a versão compatível com o SDK
npm run build:web           # gera o site estático em dist/, pronto para o GitHub Pages
npm run test:web            # testes no navegador (Playwright) sobre dist/; prints em screenshots/web/
npx tsc --noEmit            # checagem de tipos
npx expo lint               # lint
```

Rode `npx tsc --noEmit` e `npx expo lint` antes de dar uma tarefa como pronta. Se a tarefa mexe em tela, rode também `npm run build:web` e `npm run test:web` e **olhe os prints**: teste passando não garante que a página está boa. Página nova ganha uma entrada em `pages` no [e2e/web.spec.ts](e2e/web.spec.ts). O GitHub Actions roda tudo isso em cada PR ([check.yml](.github/workflows/check.yml)).

## Expo

- **Não confie na memória:** o Expo muda a cada SDK. Antes de mexer em API ou configuração do Expo, do Expo Router ou do React Native, consulte a documentação da versão instalada (`https://docs.expo.dev/versions/v58.0.0/` e `https://docs.expo.dev/llms.txt`). Na prova de conceito, um `+html.tsx` escrito de memória tirou o JavaScript do site.
- Telas ficam em `src/app/` (cada arquivo é uma rota, com nome em inglês). Componentes, hooks e lógica ficam fora de `src/app/`.
- Onde web e celular precisam ser diferentes, crie `nome.web.tsx` ao lado de `nome.tsx`. Não force a mesma tela nos dois.
- As pastas `ios/` e `android/` são geradas: nunca crie nem edite à mão. Configure pelo `app.json`.
- O Expo Go só tem os módulos nativos que vêm com ele. Uma biblioteca com código nativo próprio exige um development build.
- **Toda página tem título e descrição.** A rota declara um `page` e exporta `generateMetadata = () => pageMetadata(page)`, que o build grava no HTML; dentro da tela, `<PageHead title={page.title} />` atualiza o título da aba na navegação. Os dois vêm de [page-head.tsx](src/components/page-head.tsx). O `Head` sozinho não entra no HTML estático do SDK 58.

## Supabase

- Toda mudança no banco é uma migração em `supabase/migrations/AAAAMMDDHHMMSS_descricao.sql`, aplicada no projeto e commitada. Nada de mudar o banco pelo painel sem registrar.
- O número do arquivo é a versão que o Supabase registrou ao aplicar (`select version from supabase_migrations.schema_migrations`). Aplicou pelo conector? Renomeie o arquivo para essa versão.
- Toda tabela exposta tem **RLS ativo** e políticas explícitas. Depois de mudar o banco, rode o verificador de segurança do Supabase.
- O app usa só a chave **publicável** (`EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`). A chave secreta nunca vai para o app nem para o Git.
- Dados de outros sistemas (como o cardápio da USP) são buscados pelo servidor e gravados no banco; o app nunca chama a fonte direto. Funções e registros internos ficam no schema `private`.
- Toda mudança no backend atualiza [docs/backend.md](docs/backend.md): o que existe, de onde vêm os dados, quem lê e escreve, e como conferir.
- Toda dependência ou fonte externa nova ganha uma seção em [docs/pontos-de-falha.md](docs/pontos-de-falha.md): o que pode mudar, como aparece e por onde começar. Quando algo quebrar ou for atualizado, comece por lá.

## Idioma

- Código em inglês: nomes de variáveis, funções, arquivos, componentes, classes CSS e branches.
- Em português do Brasil: comentários, commits, PRs, documentação e conteúdo do site.

## Fluxo de trabalho

As regras completas estão no [CONTRIBUTING.md](CONTRIBUTING.md). As que mais importam:

- **Toda mudança entra por PR**, inclusive as muito pequenas: o GitHub recusa push direto na `main` ([decisão 0007](docs/decisoes/0007-tudo-por-pr.md)).
- Branch `tipo/descricao-curta` (`feat/`, `fix/`, `docs/`, `refactor/`, `chore/`).
- Um PR, uma intenção. Se o trabalho crescer para outra direção, divida em mais PRs.
- Preencha o template de PR para um dev que não acompanhou a conversa: o efeito importa mais que o código.
- Em **Decisões**, marque *(decidido por humano)* só o que o usuário decidiu. Não marque as suas próprias escolhas.
- Todo PR com efeito visível ou relevante para quem mantém o projeto adiciona uma linha ao CHANGELOG.md, sob a data do merge.
- Não faça merge sem o usuário pedir.
- Só use skills e plugins da [lista aprovada](docs/skills-aprovadas.md). Não instale nenhum fora dela; se um parecer útil, proponha ao usuário e registre-o lá depois de lê-lo.

## Explicar o backend

Vale para qualquer pessoa que trabalhe no projeto. Toda implementação que mexe no backend (banco de dados, permissões, login, APIs, funções no servidor, integrações externas, configuração e segredos) termina com uma explicação **na conversa**, além da que vai no PR.

Na conversa, a explicação é concisa e inteligível para quem não leu o código:

- o que foi construído e para que serve;
- por onde os dados passam e onde ficam guardados;
- quem pode ver ou mudar o quê;
- como testar ou conferir;
- o que ficou frágil ou pendente.

No PR, os mesmos pontos podem ser mais sucintos.

## Decisões

Leia [docs/decisoes/](docs/decisoes/) antes de propor algo estrutural. Se a proposta contradiz uma decisão registrada, diga isso e pergunte antes de seguir. Decisões novas de tecnologia, hospedagem, organização ou convenção ganham uma nota lá.

## Conteúdo

- **Não invente fatos sobre o Grêmio**: nomes, cargos, gestões, valores, datas, contatos, horários, endereços. Se a informação não foi dada, use um marcador visível (`[A PREENCHER: ...]`) e avise o usuário.
- Nada de dados pessoais de estudantes no repositório. Toda funcionalidade segue a LGPD: leia [docs/lgpd.md](docs/lgpd.md) antes de coletar, guardar ou mostrar dado de pessoa.
- Nada de segredos (chaves, tokens, senhas) no repositório.

## Fujas

Todo material do Fuja tem dois arquivos: o PDF, para pessoas, e o Markdown, para IAs ([decisão 0010](docs/decisoes/0010-fujas-pdf-e-markdown.md)). Material novo só entra com os dois; se chegar um só, gere o outro a partir dele seguindo o padrão de [docs/fujas.md](docs/fujas.md), e rode `node scripts/fujas/conferir.mjs` antes do PR. Para aparecer na tela, o PDF vai para o Storage e entra no catálogo do banco por `scripts/fujas/catalogo.mjs` ([passo a passo](docs/fujas.md#material-novo-passo-a-passo)). PDFs não entram no git: os créditos trazem nomes de estudantes.

## App

O site vai virar um app para iOS e Android ([decisão 0005](docs/decisoes/0005-site-vira-app.md)). Toda implementação segue os princípios de [docs/app.md](docs/app.md), mesmo antes de existir app. Ao mexer numa funcionalidade, atualize a linha dela no tracker e preencha a seção **App** do PR. Se algo só puder ser feito de um jeito que atrapalhe o app, diga isso ao usuário antes de seguir.

## Login

Antes de mexer em login, sessão ou permissões, leia [docs/seguranca/login-google.md](docs/seguranca/login-google.md). Visitante não precisa de login; permissões são por entidade e checadas no servidor.


## Regras de UI e texto (anti slop)

Estas regras evitam que o site pareça "gerado por IA". Um pedido explícito de quem está trabalhando com você prevalece sobre elas: nesse caso, siga o pedido e avise em uma linha qual regra ficou de fora.

1. **Texto concreto, sem slogans.** Diga o que a página oferece (bandejão, salas livres, provas resolvidas). Evite frases de efeito como "Viver de presente, consolidando o futuro". *Por quê:* as eleições acabaram; slogan não informa nada.
2. **Não repita o mesmo número de destaque em mais de uma seção da mesma página, e dê contexto a cada um** (o que conta, para quem). Dados como datas, horários e valores não contam. *Por quê:* números repetidos parecem enchimento.
3. **No máximo 2 grades de cards por página, sem numerar cards (1, 2, 3, 4).** Prefira listas, texto corrido ou tabelas quando o conteúdo pedir. *Por quê:* cards em toda seção é a marca mais visível de template de IA.
4. **Não acrescente animações que escondam conteúdo.** Nada de conteúdo que começa invisível (fade-in, aparecer ao rolar). Animação nova só se pedirem. *Por quê:* conteúdo que espera fade-in ou rolagem para aparecer parece vazio.
5. **Cores, fontes, espaçamentos e arredondamento só pelos tokens de `src/constants/theme.ts`** (`Colors`, `Fonts`, `Spacing`). Os estilos de cada tela usam esses tokens: não crie cores nem fontes novas no meio do código. *Por quê:* mantém a identidade visual única.
6. **Sem indicadores decorativos que sugerem um estado falso.** Um estado real, vindo dos dados (como "em avaliação"), pode aparecer; bolinhas ou cores sem significado, não. *Por quê:* o usuário entende como "ativo/inativo".
7. **Não repita à mão o mesmo bloco de links em várias seções.** A navegação já vem dos arquivos de abas (regra 11). *Por quê:* links duplicados confundem.
8. **Links de card que só levam à página: "Mais informações".** Botões de ação mantêm o verbo da ação ("Baixar CSV", "Enviar e-mail"). *Por quê:* facilita publicar novos cards sem tirar clareza das ações.
9. **Sem rolagem horizontal no site em 375, 1024 e 1440 px, e nada cortado em celular de tela pequena.** *Por quê:* um cabeçalho que transborda corta botões importantes.
10. **Nunca invente dados** (horários, preços, números, depoimentos). Sem fonte, escreva `[confirmar]` e liste esses pontos ao usuário; não publique com eles. *Por quê:* o site é de serviço; dado errado prejudica alunos.
11. **A navegação vem de `src/components/app-tabs.tsx` (celular) e `app-tabs.web.tsx` (web).** Não crie listas paralelas de links. Não edite arquivos gerados (`dist/`, `ios/`, `android/`, `.expo/`). *Por quê:* a próxima geração apaga a mudança.

### Antes de dar uma página como pronta

12. Rode a skill **`/anti-slop`** ([como instalar](docs/design/anti-slop.md)) na página e corrija os itens `[bug]` e `[IA]` que ela apontar no que esta tarefa criou ou alterou.
