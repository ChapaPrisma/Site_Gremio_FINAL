---
arquivo: MAT2454-bloco-maximos-minimos_resolucao
pdf: MAT2454-bloco-maximos-minimos_resolucao.pdf
materia: Cálculo II
codigo: MAT2454
prova: P2
conjunto: bloco
versao: resolucao
em_revisao: false
questoes: [MAT2454-2022-P2-Q3, MAT2454-2022-P2-Q4]
---

# Cálculo II · MAT2454 · P2 · Bloco · Máximos e mínimos · Resolução

Bloco de conteúdo: Máximos e mínimos — 2 questões das provas de 2022, agrupadas por assunto. Cada questão traz o código da prova de origem; as alternativas estão na mesma ordem dos PDFs por ano.

<!-- página 1 -->
## Questão 1

<!-- questao: MAT2454-2022-P2-Q3 -->

**Origem:** MAT2454-2022-P2-Q3

**Tópicos:** Pontos críticos e Hessiana

### Enunciado

Determine os pontos críticos da função $f(x, y) = x^2 y + x y^2 - x y$ e classifique-os como pontos de máximo local, mínimo local ou de sela.

### Resolução · padrão P-CRITICOS

**Ideia-chave.** Fatore cada equação de $\nabla f = 0$ e trate os casos; depois classifique pelo determinante da Hessiana.

$f_x = y(2x + y - 1)$, $f_y = x(2y + x - 1)$. Casos: $y = 0 \Rightarrow x(x - 1) = 0$: $(0,0)$, $(1,0)$. $y = 1 - 2x \Rightarrow x(1 - 3x) = 0$: $(0,1)$, $(1/3, 1/3)$.

$f_{x x} = 2y$, $f_{y y} = 2x$, $f_{x y} = 2x + 2y - 1$. $\det H(0,0) = \det H(1,0) = \det H(0,1) = -1 < 0$: selas. $\det H(1/3, 1/3) = 4/9 - 1/9 = 1/3 > 0$ com $f_{x x} = 2/3 > 0$: mínimo local.

**Resposta.** selas em $(0,0)$, $(1,0)$, $(0,1)$; mínimo local em $(1/3, 1/3)$, com $f = -1/27$

**Armadilha.** Dividir por $x$ ou $y$ ao resolver o sistema e perder as soluções com $x = 0$ ou $y = 0$.

**Checagem.** $f = x y (x + y - 1)$ se anula nas retas $x = 0$, $y = 0$ e $x + y = 1$; os três vértices do triângulo são selas e o mínimo fica dentro, onde $f < 0$ ✓.

<!-- página 2 -->
## Questão 2

<!-- questao: MAT2454-2022-P2-Q4 -->

**Origem:** MAT2454-2022-P2-Q4

**Tópicos:** Multiplicadores de Lagrange

### Enunciado

Seja $f : \mathbb{R}^3 \to \mathbb{R}$ dada por $f(x, y, z) = (x + y) z$. Determine o valor máximo e o valor mínimo de $f$ em

$$C = \{(x, y, z) \in \mathbb{R}^3 : x^2 + y^2 - z^2 = 1\ \text{ e }\ (x - 1)^2 + (y - 1)^2 + z^2 = 1\}.$$

### Resolução · padrão P-LAGRANGE

**Ideia-chave.** $C$ é compacto (hiperboloide fechado ∩ esfera), então máximo e mínimo existem (Weierstrass). Com dois vínculos, os candidatos são os pontos onde $\nabla f$, $\nabla g$ e $\nabla h$ são LD: o determinante $3 \times 3$ se anula.

$\det \begin{pmatrix} z & z & x + y \\ x & y & -z \\ x - 1 & y - 1 & z \end{pmatrix} = (y - x)(2z^2 + x + y) = 0$.

Caso $x = y$: $2x^2 - z^2 = 1$ e $2(x - 1)^2 + z^2 = 1$; somando, $x^2 - x = 0$. $x = 0$ dá $z^2 = -1$ (impossível); $x = 1$ dá $z = \pm 1$.

Caso $x + y = -2z^2$: somando os vínculos, $x^2 + y^2 = x + y = -2z^2 \le 0$, logo $x = y = z = 0$, que não está em $C$.

$f(1, 1, 1) = 2$ e $f(1, 1, -1) = -2$.

**Resposta.** máximo $2$ em $(1, 1, 1)$; mínimo $-2$ em $(1, 1, -1)$

**Armadilha.** Usar só um multiplicador: com duas restrições, $\nabla f = \lambda \nabla g + \mu \nabla h$. A condição do determinante é a mesma coisa em forma compacta.

**Checagem.** Na questão 2, a derivada de $f$ ao longo de $C$ em $(1, 1, 1)$ deu zero, coerente com um extremo ali.

