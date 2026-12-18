# 0007. Toda mudança entra por pull request, sem exceção

- **Data:** 2026-12-18
- **Situação:** Em vigor
- **Decidido por:** humano
- **Substitui:** o item das mudanças muito pequenas da [decisão 0003](0003-fluxo-de-contribuicao.md)

## Contexto

A decisão 0003 deixava mudanças muito pequenas (erro de digitação, link quebrado) irem direto para a `main`. Depois disso, o repositório ganhou uma regra no GitHub (ruleset "main") que exige pull request para qualquer mudança na `main`, sem pedir aprovação, e impede apagar a branch ou reescrever o histórico. Os documentos e a regra passaram a dizer coisas diferentes.

## Decisão

- **Toda mudança entra por pull request**, inclusive as muito pequenas. A regra do GitHub fica como está.
- Mudanças muito pequenas podem ter um resumo de uma linha e não precisam de linha no changelog.
- O resto da decisão 0003 continua valendo: nenhum PR é revisado por enquanto, e quem abre faz o merge.

## Consequências

- Todo o histórico da `main` passa por PR, então até as menores mudanças ficam registradas.
- Corrigir um erro de digitação custa um PR de uma linha.
