# 0011. A Minerva rege o site

- **Data:** 2026-12-24
- **Situação:** Em vigor
- **Decidido por:** a direção, humano (usuário, depois de quatro rodadas de maquetes): a Minerva como base, os azulejos e os personagens nas seções em que fazem sentido, e as dinâmicas das maquetes "campus em 3D" e "futebol de botão" como recursos em alguns lugares. Onde cada peça entra, as cores exatas, a fonte e o resto do sistema foram escolha do Claude.

## Contexto

O site funcionava com as telas provisórias do template do Expo: a [ordem de trabalho](../escopo.md) era fazer primeiro os dados e a lógica. Faltava uma identidade que não parecesse modelo pronto e servisse à web, ao iOS e ao Android.

## Decisão

O sistema está descrito em [DESIGN.md](../../DESIGN.md), e o produto, em [PRODUCT.md](../../PRODUCT.md). Os valores ficam em [src/constants/theme.ts](../../src/constants/theme.ts). Em resumo:

| Peça | Onde entra | Por que ali |
|---|---|---|
| Minerva | Topo do Início, recorte no cabeçalho de todas as páginas, ícone do site e do app, imagem de compartilhamento | É a marca do Grêmio |
| Azulejos | Grupos de extensão (um por grupo) e Agenda (um por trilha) | Viram símbolo: a pessoa reconhece o grupo ou a trilha |
| Personagens e cenas | Fila no Início quando há bandejão servindo; uma cena por página do Guia | Mostram o assunto; a fila responde à hora |
| Bandeja | Cardápio | É como a comida chega |
| Mata-mata | Cardápio e Grupos | Ajuda quem não sabe escolher |
| Futebol de botão | Página 404 e uma página do Guia | Um endereço errado vira caminho para nove páginas |
| Campus em 3D | Página própria, ligada de Circulares e dos prédios | Serve para achar prédio e entender trajeto |

Os desenhos são SVG escrito no código (`src/art/`), sem serviço externo. A fonte Archivo (licença OFL) vai junto com o site: nada é pedido ao Google.

## Alternativas consideradas

- **Azulejo, personagem ou jogo como base do site inteiro:** foram maquetes completas. Cansam quando se repetem em toda página e atrapalham quem só quer saber o almoço.
- **Biblioteca de componentes web** (shadcn/ui, Tailwind): não roda no app ([decisão 0006](0006-stack.md)).
- **Um tema só, claro:** o celular de muita gente fica no escuro; as cores já são tokens, e ter os dois custa pouco.

## Consequências

- Cor nova passa por `theme.ts`, no claro e no escuro.
- Tela nova escolhe a peça pelo uso. Se o desenho pode sair sem a pessoa perder nada, ele sai.
- Falta confirmar a autoria e o direito de uso da gravura do prédio antigo (rodapé), que veio do site antigo: `[A CONFERIR: autor e licença da gravura]`.
