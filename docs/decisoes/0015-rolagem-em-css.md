# 0015. Rolagem animada em CSS puro, sem GSAP nem rolagem suave por JavaScript

- **Data:** 2026-12-24
- **Situação:** Em vigor
- **Decidido por:** deixar as animações mais lisas, sobretudo as de rolagem, humano. O caminho, escolha do Claude.

## Contexto

A rolagem do Início engasgava. Medindo com a roda do mouse no Chrome, 35% dos quadros atrasavam num computador comum e 50% com o processador 4 vezes mais lento. A causa não era o GSAP:

- o painel de azulejos da abertura virava em 3D e deixava 180 camadas vivas na placa de vídeo, mesmo parado e fora da tela;
- ele se desmontava peça por peça enquanto a pessoa rolava;
- cada número que contava refazia o layout da página inteira, 60 vezes por segundo.

## Decisão

- O painel vira em 2D (`scaleX`) e não se desmonta mais na saída.
- O que acompanha a rolagem usa `animation-timeline` com `view-timeline`, em [src/motion.css](../../src/motion.css). O navegador move as peças junto com a página, sem JavaScript, e elas vão e voltam com o dedo.
- A contagem dos números fica num gancho pequeno ([count-up.web.ts](../../src/lib/count-up.web.ts)), isolada no próprio quadro.
- O GSAP sai do projeto: nada mais o usava.

Depois disso, na mesma medida: de 3% a 6% dos quadros atrasados no computador comum e de 1% a 13% no lento, conforme a carga da máquina na hora. O trabalho de reorganizar camadas caiu de 597 para cerca de 40 ms por segundo.

## Alternativas consideradas

- **Só consertar as causas e manter o GSAP:** ficaria quase tão liso, mas com 45 kB a mais e com as peças movidas pelo JavaScript, que atrasa quando a página está ocupada.
- **Rolagem suave por JavaScript (Lenis, ScrollSmoother):** dá inércia à roda do mouse, mas não conserta engasgo. Ela também muda o jeito de rolar que a pessoa já conhece, não ajuda no celular e precisa de exceção em cada mapa e lista que rola por dentro.
- **Tirar as animações:** o mais leve, e o contrário do pedido.

## Consequências

- Safari antes do 26 e Firefox antes do 159 mostram tudo parado e no lugar.
- O app continua sem estas animações. As que valerem a pena ganham versão em Reanimated.
