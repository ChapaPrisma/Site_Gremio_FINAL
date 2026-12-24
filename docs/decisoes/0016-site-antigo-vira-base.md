# 0016. O site antigo é a base do conteúdo e das funcionalidades

- **Data:** 2026-12-24
- **Situação:** Em vigor. Substitui a [decisão 0001](0001-comecar-do-zero.md)
- **Decidido por:** humano. O usuário abriu a branch de migração em 2026-12-20, sabendo que ela contradizia a 0001, e pediu o merge na `main` em 2026-12-24.

## Contexto

A decisão 0001 mandava começar do zero, sem aproveitar código nem conteúdo do site antigo (`ChapaPrisma/Site_gremio_poli`). A migração foi feita numa branch à parte, com o combinado de só rever a 0001 se a branch virasse a principal. Ela virou.

## Decisão

O site antigo é a base do conteúdo e das funcionalidades, com três limites:

- **Código e visual são novos.** O que vem do site antigo é reescrito na stack atual ([decisão 0006](0006-stack.md)) e com a identidade da Minerva ([decisão 0011](0011-identidade-minerva.md)).
- **Fato vindo de lá não é fato conferido.** Entra com `[A CONFERIR: ...]` até alguém confirmar.
- **Material de campanha não entra**, nem dados pessoais de estudantes.

O mapa do que veio e do que falta está em [migracao.md](../migracao.md).

## Consequências

- Antes de criar uma funcionalidade, vale olhar como o site antigo resolvia o mesmo problema.
- Os marcadores `[A CONFERIR]` ficam visíveis no site publicado até serem resolvidos.
