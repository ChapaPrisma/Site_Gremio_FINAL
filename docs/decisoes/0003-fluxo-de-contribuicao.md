# 0003. Fluxo de contribuição: PRs sem revisão obrigatória e changelog desde o início

- **Data:** 2026-12-17
- **Situação:** Em vigor, exceto o item das mudanças muito pequenas, substituído pela [decisão 0007](0007-tudo-por-pr.md)
- **Decidido por:** humano

## Contexto

Boa parte do desenvolvimento é feita com IA, que implementa mais rápido do que uma pessoa consegue acompanhar. Era preciso um fluxo que deixasse cada mudança compreensível depois, sem travar o ritmo.

## Decisão

- Toda mudança entra por pull request, exceto as muito pequenas (erro de digitação, link quebrado, ajuste de texto sem efeito em layout ou comportamento). *Substituído pela [decisão 0007](0007-tudo-por-pr.md): agora tudo entra por PR.*
- **Por enquanto, nenhum PR é revisado**: quem abre faz o merge, e o PR serve de registro. Isso deve ser revisto quando houver uma equipe.
- Todo PR tem um resumo escrito para devs, mas sem detalhe técnico desnecessário.
- Na seção de decisões do PR, só as decisões tomadas por uma pessoa são marcadas como tal.
- O CHANGELOG.md é mantido desde o primeiro commit.

As regras detalhadas estão no [CONTRIBUTING.md](../../CONTRIBUTING.md).

## Consequências

- Sem revisão, o resumo do PR e o changelog são o único registro legível do que mudou: precisam ser bem feitos.
- Erros podem chegar à `main` sem segundo olhar.
