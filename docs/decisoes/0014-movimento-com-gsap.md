# 0014. Movimento: CSS nas cenas e GSAP na rolagem, só na web

- **Data:** 2026-12-24
- **Situação:** Substituída em parte pela [0015](0015-rolagem-em-css.md): a rolagem passou para CSS. As cenas em CSS continuam.
- **Decidido por:** o site ter animação e usar as skills já instaladas, humano. GSAP só na web, e o que se mexe, escolha do Claude.

## Contexto

O usuário achou o site parado e igual em toda parte. As cenas desenhadas pediam vida, e o Início, um ritmo de rolagem. O site abre no 4G e vai virar app.

## Decisão

- **Cenas:** animadas em CSS ([src/motion.css](../../src/motion.css)), por classes dentro do próprio SVG (braço, roda, vapor, bandeirinha).
- **Rolagem:** [GSAP](https://gsap.com) com ScrollTrigger, pelo gancho [useScrollMotion](../../src/lib/scroll-motion.web.ts). São cerca de 45 kB comprimidos, baixados por `import()` depois que a página abriu. No app, o gancho não faz nada.
- **Regras:** o HTML sai completo e parado; só entra em cena o que ainda está abaixo da tela; quem pede menos movimento não vê nenhum e nem baixa a biblioteca; o que se mexe sem parar (o letreiro) tem botão de pausa.

## Alternativas consideradas

- **Só CSS (`animation-timeline: view()`):** sem biblioteca, mas o Firefox ainda não aceita por padrão, e a contagem e os azulejos que se montam pediriam JavaScript de qualquer jeito.
- **Reanimated em tudo:** serviria ao app também, mas as cenas são SVG em texto, e cada peça animada teria de virar componente.

## Consequências

- O app começa sem estas animações. As peças que valerem a pena ganham versão em Reanimated.
- A licença do GSAP é gratuita, inclusive para uso comercial, mas não é de código aberto. Ela proíbe usar o GSAP para criar uma ferramenta de animação que concorra com a Webflow, o que não é o caso.
- [skills-aprovadas.md](../skills-aprovadas.md) deixava o GSAP de fora por não rodar no app. Esta nota abre a exceção: só na web, com o app funcionando sem ele.
