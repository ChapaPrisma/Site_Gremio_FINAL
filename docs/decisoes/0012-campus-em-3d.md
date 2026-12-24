# 0012. Three.js só na página do campus em 3D

- **Data:** 2026-12-24
- **Situação:** Em vigor
- **Decidido por:** trazer a maquete em 3D para o site, humano. Usar three.js, carregar só nessa página e mostrar o mapa em 2D no app foram escolha do Claude.

## Contexto

O usuário aprovou a maquete do campus em 3D e pediu que ela entrasse como recurso, sem poluir. O site é estático, abre no 4G e vai virar app.

## Decisão

- A maquete vive em `/guide/campus` e usa [three.js](https://threejs.org) (licença MIT).
- O three.js só é baixado quando alguém abre essa página, por `import()`. Nenhuma outra página carrega esse código.
- No iOS e no Android, a mesma rota mostra o mapa em 2D que já existe ([campus-map.tsx](../../src/components/campus-map.tsx)), com os mesmos dados. O navegador sem WebGL também cai nesse mapa.
- Tudo o que a maquete mostra existe em texto na mesma página.

## Alternativas consideradas

- **Google Maps ou Mapbox em 3D:** pedem chave, têm cota e mandam dados de quem visita para fora.
- **WebGL sem biblioteca:** nenhum quilobyte de three.js, mas muito código para manter por uma gestão que troca todo ano.
- **`expo-gl` com three.js no app:** levaria a maquete ao celular nativo, com mais uma dependência nativa e trabalho de desempenho. Pode vir depois, se a página for usada.

## Consequências

- Mais uma dependência para atualizar. Só a página do campus quebra se ela mudar ([pontos-de-falha.md](../pontos-de-falha.md)).
- Os prédios vêm do OpenStreetMap; a altura deles na maquete é aproximada.
