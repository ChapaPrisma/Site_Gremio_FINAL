# 0004. Modelo de acesso: login opcional, qualquer conta Google e papéis por entidade

- **Data:** 2026-12-17
- **Situação:** Em vigor
- **Decidido por:** humano

## Contexto

Várias funcionalidades pensadas para o site ([escopo](../escopo.md)) dependem de saber quem é a pessoa: acompanhar coisas, comprar na loja, entidades publicando no calendário, ex-alunos. Mas a maior parte do site (conteúdo, cardápio, calendário) é útil sem nada disso, e parte do público não tem e-mail @usp.br.

## Decisão

- **Visitante pode ser qualquer pessoa**: tudo que é aberto funciona sem login.
- O login é com Google e aceita **qualquer conta Google**.
- O **@usp.br**, conferido no servidor pelo campo `hd`, é um selo de "aluno USP verificado", e cada funcionalidade decide se o exige.
- As permissões são **por entidade** (CA, atlética, grupo de extensão, diretoria, loja): uma pessoa pode ter papéis diferentes em entidades diferentes.
- O projeto do Google Cloud fica numa **conta institucional do Grêmio**, com pelo menos dois administradores.

Os detalhes e os cuidados de implementação estão em [login-google.md](../seguranca/login-google.md).

## Consequências

- O site precisa de um banco de dados com regras de acesso por entidade desde que o primeiro recurso com login entrar.
- O selo @usp.br prova que a pessoa é da USP, não que é da Poli. Se alguma funcionalidade precisar restringir à Poli, isso pede outra solução.
- Quem não tem conta Google fica sem login por enquanto.
