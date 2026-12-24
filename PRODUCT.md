# Product

<!-- impeccable:product-schema 1 -->

O que é o produto, para quem desenha ou revisa uma tela (pessoa ou agente). O escopo completo está em [docs/escopo.md](docs/escopo.md). Os itens marcados *(inferido)* saíram do repositório e das conversas do projeto, e ainda não foram confirmados pela diretoria.

## Platform

adaptive

## Users

- **Estudantes da Poli-USP**, quase sempre no celular e entre uma aula e outra: querem saber que bandejão está aberto e o que tem, quando vence um prazo, que sala está livre, onde passa o circular.
- **Ingressantes**, que não conhecem os lugares, as siglas nem os sistemas da USP.
- **Quem quer falar com o Grêmio ou acompanhar o que ele faz**: demandas, contas, projetos *(inferido)*.
- **Empresas, instituições e grupos** que podem fazer uma parceria.
- **Ex-alunos**, que por enquanto têm uma página e o azulejo da turma; a rede entre eles ainda está em estudo.

## Product Purpose

Apresentar o Grêmio (quem é, o que faz, o que quer fazer) e reunir num lugar só o que o politécnico consulta no dia a dia *(escolha do usuário)*. Funcionou se a pessoa acha a resposta na primeira tela e volta no dia seguinte *(inferido)*.

## Positioning

É o site dos alunos da Poli feito por alunos da Poli: junta dados da USP que hoje estão em sistemas separados (cardápio, USPolis, JupiterWeb, SPTrans, Calendário Escolar) e os mostra do jeito que o aluno pergunta.

## Operating Context

- Consulta rápida, de pé, com uma mão e 4G ruim. A última cópia dos dados fica no aparelho.
- O calendário manda: recepção, matrícula, provas e recesso mudam o que importa. Em recesso, quase nada abre, e a tela precisa continuar útil.
- Quem mantém o site muda a cada gestão: código e textos precisam ser entendidos por quem chega.

## Capabilities and Constraints

- Um código só (Expo) para a web, hoje no GitHub Pages, e depois para iOS e Android ([decisão 0006](docs/decisoes/0006-stack.md)).
- Visitante não precisa de login. Contas e edição por entidade ainda não existem.
- LGPD: nenhum dado pessoal de estudante no repositório ([docs/lgpd.md](docs/lgpd.md)).
- Fato que ninguém confirmou aparece marcado: `[A PREENCHER: …]` ou `[A CONFERIR: …]`.
- Nomes: "bandejão", "circular", "bixo", "Biênio". O site é do **Grêmio Politécnico**.

## Brand Commitments

- **A Minerva do Grêmio** é a marca, e o site inteiro parte dela *(escolha do usuário, dezembro de 2026)*.
- Os azulejos, os personagens desenhados, a maquete do campus, o futebol de botão e o mata-mata entram onde têm uso, nunca como enfeite de fundo *(escolha do usuário)*.
- O site tem de ser vivo, agradável e divertido, e não só informar *(escolha do usuário)*.
- Voz: direta, em português do Brasil, frases curtas, sem slogan.

## Evidence on Hand

- Cardápio, horários, 37 datas de 2027, 33 grupos, salas, disciplinas e linhas de ônibus vêm do banco, com a fonte citada em cada tela.
- **Não existe e não pode ser inventado:** depoimento, número de associados, lista de diretores, valores, patrocinadores, fotos de pessoas.

## Product Principles

1. A resposta vem antes da explicação: primeiro o que abre agora, depois como funciona.
2. Todo desenho carrega informação ou marca um lugar. O que ele mostra está escrito também.
3. Vazio, fechado e sem internet são estados normais, com tela própria.
4. Nada depende de saber usar: jogo e maquete são atalhos, e a lista em texto continua ali.
5. O que serve na web tem de servir no app.

## Accessibility & Inclusion

- Contraste de 4,5:1 no texto, alvos de 44 pontos ou mais, tudo pelo teclado, nomes para o leitor de tela.
- Quem pede menos movimento no aparelho não vê animação. O letreiro do Início tem botão de pausa.
- Sem rolagem horizontal em 375, 1024 e 1440 px.
