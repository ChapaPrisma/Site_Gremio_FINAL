<!--
Veja o CONTRIBUTING.md. Escreva para um dev que não acompanhou a conversa:
o efeito da mudança importa mais que o código.
-->

## O quê

<!-- A mudança em uma ou duas frases. -->

## Por quê

<!-- O problema ou pedido que levou a ela. -->

## Decisões

<!--
As escolhas que importam e a alternativa descartada.
Marque com *(decidido por humano)* as que uma pessoa tomou.
Se mudou o registro de decisões, ponha o link da nota.
-->

-

## Como verificar

<!-- Passos para ver funcionando; prints de antes e depois se o efeito é visual. -->

1.

## Entrega

<!--
Marque o que vale para esta mudança e apague o que não se aplica.
Numa mudança muito pequena, apague a seção.
-->

- [ ] `npx tsc --noEmit` e `npx expo lint` passam
- [ ] Mexe em tela: `npm run test:web` passa e olhei os prints de 375, 1024 e 1440 px (ficam em `screenshots/web/` e no artefato da execução "Verificar")
- [ ] Mexe em tela: conferi no celular, pelo Expo Go
- [ ] Mexe em tela: rodei `/anti-slop` e corrigi os itens `[bug]` e `[IA]`
- [ ] Links, botões e estados de carregamento e de erro conferidos
- [ ] Página nova: título e descrição (`pageMetadata`), um h1 e uma entrada no `e2e/web.spec.ts`
- [ ] Acessibilidade: texto alternativo nas imagens, contraste e navegação por teclado
- [ ] Nenhum dado inventado; os marcadores `[A PREENCHER]` estão listados em **Fora do escopo e riscos**
- [ ] Nenhum segredo no código; só usei skills da [lista aprovada](https://github.com/ChapaPrisma/Site_Gremio_FINAL/blob/main/docs/skills-aprovadas.md)
- [ ] Mexe no backend: a explicação está na conversa e, mais curta, neste PR

## Fora do escopo e riscos

<!-- O que ficou para depois e o que pode quebrar. -->

-

## Dados pessoais (LGPD)

<!--
Se a mudança guarda ou mostra dado de pessoa, responda o checklist de docs/lgpd.md: que dados, para quê e
com qual base legal; quem vê e quem muda; onde fica e por quanto tempo; como a pessoa vê, corrige e apaga.
Se não guarda nem mostra, "não se aplica".
-->

-

## App

<!--
Como esta mudança fica no app (ver docs/app.md): o que ela facilita, o que vai exigir retrabalho.
Atualize a linha da funcionalidade no tracker. Se não afeta o app, "não se aplica".
-->

-

## Changelog

<!-- A linha adicionada ao CHANGELOG.md, ou "não se aplica" e o motivo. -->

-
