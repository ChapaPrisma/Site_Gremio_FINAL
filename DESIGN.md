---
name: Grêmio Politécnico
description: A Minerva do Grêmio em azul e branco, com amarelo para o que é de agora.
colors:
  azul-minerva: "#222e84"
  azul-minerva-escuro: "#1b2470"
  amarelo: "#ffc72c"
  gelo: "#eceffa"
  branco: "#ffffff"
  tinta: "#161c47"
  tinta-suave: "#545c86"
  noite: "#0d1136"
  tijolo: "#b93c17"
  gramado: "#22704a"
typography:
  display:
    fontFamily: "Archivo-Heading"
    lineHeight: 1
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "Archivo-Heading"
    lineHeight: 1.04
  title:
    fontFamily: "Archivo-Bold"
    fontSize: "21px"
    lineHeight: "26px"
  body:
    fontFamily: "Archivo-Regular"
    fontSize: "17px"
    lineHeight: "26px"
rounded:
  none: "0px"
spacing:
  one: "4px"
  two: "8px"
  three: "16px"
  four: "24px"
  five: "32px"
  six: "64px"
components:
  button-primary:
    backgroundColor: "{colors.amarelo}"
    textColor: "{colors.azul-minerva}"
    rounded: "{rounded.none}"
    padding: "16px 24px"
  chip:
    textColor: "{colors.azul-minerva}"
    rounded: "{rounded.none}"
    padding: "8px 14px"
  chip-selected:
    backgroundColor: "{colors.azul-minerva}"
    textColor: "{colors.branco}"
---

# Design System: Grêmio Politécnico

O arquivo que manda é [src/constants/theme.ts](src/constants/theme.ts); os valores daqui são cópia dele. Se os dois discordarem, corrija este. A decisão está em [docs/decisoes/0011-identidade-minerva.md](docs/decisoes/0011-identidade-minerva.md).

## Overview

**Creative North Star: "A bandeira na fachada"**

A Minerva é grande, chapada e em duas cores, como uma bandeira pendurada no prédio. Ela ocupa o topo do Início, aparece recortada no cabeçalho de todas as páginas, e a gravura do prédio antigo fecha o rodapé. Em volta dela, cada página tem uma capa colorida com a cena do seu assunto, em faixas de cor de ponta a ponta, fio grosso e texto grande alinhado à esquerda.

Os desenhos entram onde têm serviço. O azulejo é o símbolo de um grupo. Na Agenda, quem marca a data é o logo de quem a organiza *(decidido por humano)*. A bandeja mostra o cardápio. A fila aparece quando um bandejão está servindo. Cada cena diz onde a pessoa está: o balcão é o Cardápio, a sala de aula é Salas, o pote de moedas é a Transparência.

**Key Characteristics:**

- Azul e branco no comando, amarelo no que é de agora ou no que se aperta.
- Cantos retos, contornos de 2 px, fio de 4 px abrindo cada bloco.
- Uma família de letra só, do texto ao título.
- Sem sombra, sem degradê, sem cartão dentro de cartão.

## Colors

Duas cores de bandeira, uma de destaque e um azul quase preto para o texto.

### Primary

- **Azul Minerva** (#222e84): cabeçalho, rodapé, títulos, links, contornos e opção escolhida.

### Secondary

- **Amarelo** (#ffc72c): botão principal, marca de "agora", faixa com o que é do dia. No escuro, a faixa vira azul e o amarelo passa para o título e a opção escolhida.

### Neutral

- **Tinta** (#161c47): texto. **Tinta suave** (#545c86): texto de apoio.
- **Gelo** (#eceffa): faixa de apoio e fundo de mapa. **Noite** (#0d1136): fundo do tema escuro.

No escuro, o título e o contorno clareiam (#cdd4f7), a faixa de apoio vira #181e52 e a amarela, #232d7d.

### Tons de capa

Oito tons claros, um por cena, para capas, cômodos do Prédio e quadros de link: `sun`, `sky`, `peach`, `mint`, `lilac` e, cheios, `brick`, `green`, `night`. Em todos, o texto é o azul da Minerva ou o branco, com 4,5:1 no mínimo. No escuro, cada tom vira a sua versão funda. O componente `Toned` aplica o tom e troca as cores do que está dentro.

### Named Rules

**The Uma Faixa Amarela Rule.** No máximo uma faixa amarela no conteúdo de cada página, e nela está o que a pessoa veio ver ou fazer. A exceção é uma chamada no fim de uma página longa.

**The Um Tom por Assunto Rule.** O tom vem da cena (`wall` em `src/art/scenes.ts`), e a mesma página usa a mesma cena na capa, no Prédio e nos links. A cor vira endereço.

**The Cor Vem do Tema Rule.** Tela nenhuma escreve hexadecimal. Peça `text`, `border`, `accent`; a faixa (`Section tone`) troca o valor.

## Typography

**Display e Body:** Archivo, em arquivos do próprio site (licença OFL). O título usa o corte extranegrito, um pouco mais largo (`Archivo-Heading`).

### Hierarchy

- **Display** (`title`, de 37 a 78 px conforme a tela): nome da página e a contagem da Agenda.
- **Headline** (`subtitle`, de 28 a 42 px): título de cada faixa.
- **Title** (`heading`): nome de um item.
- **Body** (`default`, 17/26 px; `lead` um pouco maior; `small` para fonte e observação). Linha de texto com 680 px no máximo.

**The Peso é Família Rule.** Nunca `fontWeight`: cada peso é um arquivo, e o iOS e o Android escolhem pelo nome (`Fonts.bold`).

## Layout

Faixas de ponta a ponta (`Section`), conteúdo com 1200 px no máximo e 20 px de margem. Na tela larga, `split` põe o título à esquerda e o conteúdo à direita; no celular, um embaixo do outro. Listas usam `RuledRow` (fio de 4 px, nome, conteúdo) no lugar de grades de cartões; páginas de texto também (`Article`). Quando os itens são lugares do site, `SceneLinks` mostra cada um pela cena dele. O corte entre celular e tela larga é 760 px; a bandeja deitada e o painel do ano pedem mais espaço (880 e 900 px).

Todo toque tem 44 px de altura, inclusive o link sozinho na linha. Enquanto os dados não chegam, `DataStatus` reserva a altura da tela, para nada saltar depois.

## Elevation & Depth

Não há sombra. A profundidade vem da troca de faixa e do contorno. A única peça com volume é a bandeja de aço, porque é um objeto.

## Shapes

Canto reto em botão, campo, chip e moldura. Redondo só no que é redondo de verdade: ponto do mapa, botão de futebol, copo, bandeja.

## Components

- **Botão** (`Button`): amarelo cheio (azul em cima da faixa amarela), um por faixa. Desabilitado fica apagado e não some.
- **Chip**: contorno de 2 px; o escolhido fica cheio. Serve de aba, filtro, caixa de marcar e ação menor.
- **Link** (`TextLink`): negrito e sublinhado grosso, sempre com as palavras do destino.
- **Campo** (`TextField`): rótulo em cima, contorno azul, ajuda entre o rótulo e a caixa.
- **Navegação**: no topo na web larga, em barra embaixo no celular.
- **Azulejo** (`src/art/tiles.ts`): um por grupo de extensão (também na parede de parcerias). O de cada turma (`src/art/class-tiles.ts`) se lê: o miolo é a engenharia, as cores são as do centro acadêmico dela, os cantos são o final do ano e os lados, a década. Na capa do Início, é estampa.
- **Capa** (`Screen cover`): o tom e a cena da página. Sem cena, a Minerva.
- **O Prédio** (`Building`): a porta de entrada da área do aluno. Cada cômodo é uma ferramenta, o térreo dá para a rua do circular, e a hora do controle muda o céu, os balcões e as luzes: de noite só ficam acesas a oficina e a quadra. Cada cômodo tem uma ação própria ao passar o mouse ou, na tela de toque, ao chegar ao meio da tela.
- **Logo na Agenda** (`src/art/track-marks.ts`): a versão mais simples do logo oficial, num quadrado que se lê com 11 px. Abre a data importante; os dias seguintes levam a cor dele, com um fio em cima e embaixo; a data discreta é um ponto.
- **Portas** (`Doors`), **placas** (`Commitments`), **letreiro** (`LedSign`), **parede de parcerias** (`PartnerWall`), **azulejo de turma** (`ClassTileMaker`), **foto atrás dos azulejos** (`JoinBand`): peças do Início e das áreas. Na parede, cada azulejo diz o nome do grupo e leva a ele.
- **Tradições** (`TraditionRows`) e **Jornal**: páginas de texto com composição própria, foto grande numa e capa de jornal na outra. Assunto com foto forte pode fugir da grade de cenas.
- **Texto em faixas** (`SceneArticle`): página em que cada seção é um assunto com vida própria (Projetos e apoio ao aluno). Uma faixa por seção, com a cor e a cena dela, alternando o lado.
- **Folha em branco** (`BlankSheet`): lista que ainda não tem nada mostra as colunas que vai ter, sem dado inventado.
- **Bandeja** (`Tray`), **linha do dia** (`MealTimeline`), **mata-mata** (`Knockout`), **futebol de botão** (`ButtonFootball`), **campus em 3D** (`CampusScene`): peças de uma tela só, cada uma com a versão em texto ao lado.

## Do's and Don'ts

### Do:

- **Do** começar a tela pela resposta: o prato, a data, a sala.
- **Do** escrever o que o desenho mostra; o desenho é ilustração (`aria-hidden`) ou tem rótulo.
- **Do** conferir claro e escuro em 375, 1024 e 1440 px.
- **Do** responder perto do toque: o que muda longe leva a tela e o foco até lá (`scrollToView`, `focusView`).
- **Do** apontar um caminho no estado vazio: a próxima refeição, a próxima data. Nada de botão desligado sem saída: Demandas, sem e-mail, copia a mensagem.
- **Do** animar a cena pela ação dela (o cozinheiro serve, o ônibus anda) e a rolagem em CSS, com a peça indo e voltando junto com a página ([decisão 0015](docs/decisoes/0015-rolagem-em-css.md)). Na tela de toque, que não tem mouse, cada cena se mexe uma vez ao chegar ao meio da tela, uma por vez (`useTouchLife`). Quem pede menos movimento vê tudo parado.

### Don't:

- **Don't** pôr azulejo, personagem ou Minerva como fundo de texto.
- **Don't** usar etiqueta miúda em cima de título, seção numerada, tarja lateral colorida ou grade de cartões iguais.
- **Don't** mostrar estado que o site não mediu: a fila desenhada não é a lotação, e o ônibus da maquete não é a posição ao vivo.
- **Don't** escrever cor, fonte ou espaço fora de `theme.ts`.
