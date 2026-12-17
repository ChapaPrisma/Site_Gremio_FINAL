# CLAUDE.md

Site do Grêmio Politécnico da USP, começado do zero em dezembro de 2026. Não use o site antigo (repositório `Site_gremio_poli`) como referência de código nem de conteúdo ([decisão 0001](docs/decisoes/0001-comecar-do-zero.md)).

## Estado atual

Atualize esta seção quando algo mudar.

- **Tecnologia e hospedagem: não definidas.** Não crie estrutura de projeto, não instale dependências e não escolha framework sem o usuário pedir.
- **Identidade visual:** aguardando a referência do usuário.

## Comandos

*A definir com a tecnologia.*

## Idioma

- Código em inglês: nomes de variáveis, funções, arquivos, componentes, classes CSS e branches.
- Em português do Brasil: comentários, commits, PRs, documentação e conteúdo do site.

## Fluxo de trabalho

As regras completas estão no [CONTRIBUTING.md](CONTRIBUTING.md). As que mais importam:

- Nada vai direto para a `main`, exceto mudanças muito pequenas (erro de digitação, link quebrado, ajuste de texto sem efeito em layout ou comportamento). Na dúvida, abra um PR.
- Branch `tipo/descricao-curta` (`feat/`, `fix/`, `docs/`, `refactor/`, `chore/`).
- Um PR, uma intenção. Se o trabalho crescer para outra direção, divida em mais PRs.
- Preencha o template de PR para um dev que não acompanhou a conversa: o efeito importa mais que o código.
- Em **Decisões**, marque *(decidido por humano)* só o que o usuário decidiu. Não marque as suas próprias escolhas.
- Todo PR com efeito visível ou relevante para quem mantém o projeto adiciona uma linha ao CHANGELOG.md, sob a data do merge.
- Não faça merge sem o usuário pedir.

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
- Nada de dados pessoais de estudantes no repositório (LGPD).
- Nada de segredos (chaves, tokens, senhas) no repositório.

## App

O site vai virar um app para iOS e Android ([decisão 0005](docs/decisoes/0005-site-vira-app.md)). Toda implementação segue os princípios de [docs/app.md](docs/app.md), mesmo antes de existir app. Ao mexer numa funcionalidade, atualize a linha dela no tracker e preencha a seção **App** do PR. Se algo só puder ser feito de um jeito que atrapalhe o app, diga isso ao usuário antes de seguir.

## Login

Antes de mexer em login, sessão ou permissões, leia [docs/seguranca/login-google.md](docs/seguranca/login-google.md). Visitante não precisa de login; permissões são por entidade e checadas no servidor.
