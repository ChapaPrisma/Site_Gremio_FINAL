# 0006. Stack: Expo (React Native) e Supabase, num código só para site e apps

- **Data:** 2026-12-18
- **Situação:** Em vigor
- **Decidido por:** humano

## Contexto

O site precisa ir ao ar primeiro e virar app de iOS e Android depois ([decisão 0005](0005-site-vira-app.md)). O [escopo](../escopo.md) pede, além de conteúdo, login, permissões por entidade ([decisão 0004](0004-modelo-de-acesso.md)), dados em tempo real, notificações e, mais tarde, loja. Quem mantém é uma equipe de estudantes que troca a cada gestão, e boa parte do código é escrita com IA.

Antes de decidir, uma prova de conceito ([PR #8](https://github.com/ChapaPrisma/Site_Gremio_FINAL/pull/8)) testou a stack. O resultado:

- Cada página sai em HTML, com títulos e texto, e o Google consegue ler.
- O JavaScript inicial do site pesa cerca de 300 KB comprimido.
- Navegação diferente por plataforma (abas no celular, barra no topo na web) saiu com dois arquivos.
- Leitura do Supabase com RLS funcionando.

## Decisão

- **Front-end:** Expo (React Native) com Expo Router, em TypeScript. Um único código gera o site (exportação estática), o app de iOS e o app de Android.
- **Backend:** Supabase. Banco Postgres com Row Level Security, login (Supabase Auth), arquivos (Storage), funções no servidor (Edge Functions) e tarefas agendadas.
- **Site, por enquanto:** GitHub Pages, publicado pelo GitHub Actions a cada merge na `main`.
- **Apps, quando chegar a hora:** compilados e publicados pelo EAS, o serviço de build do Expo, que gera a versão de iOS sem precisar de Mac.
- **URLs em inglês**, como o resto do código (`/features`, `/about`).

## Alternativas descartadas

- **Next.js para o site e Expo para o app:** o melhor site possível, mas com duas interfaces para manter.
- **Site embrulhado com Capacitor:** risco de a Apple recusar um app que é só o site, experiência com cara de site e login com Google mais complicado.
- **Flutter:** um código para tudo, mas o site gerado é o mais fraco dos três e a linguagem (Dart) é menos conhecida.
- **Firebase no lugar do Supabase:** banco não relacional, que complica os papéis por entidade.

## Consequências

- O app não herda limitações do site: onde a experiência ideal difere, há um arquivo para web (`.web.tsx`) e outro para o celular.
- O site carrega mais JavaScript que um site enxuto. O texto aparece antes, porque já está no HTML, mas a página só responde a cliques depois que o JavaScript carrega.
- Não se escreve HTML e CSS direto: a interface usa componentes do React Native.
- O Expo muda bastante a cada versão. Código e configuração seguem a documentação da versão instalada, e não a memória: na prova de conceito, um arquivo escrito de memória tirou o JavaScript do site.
- O GitHub Pages não dá prévia por PR. Se isso fizer falta, ou quando houver domínio próprio, a hospedagem deve ser revista.
- O plano gratuito do Supabase pausa o projeto depois de uma semana sem uso.
- O app foi testado num celular pela equipe em 2026-12-18, depois da decisão.
