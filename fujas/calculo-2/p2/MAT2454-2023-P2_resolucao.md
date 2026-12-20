---
arquivo: MAT2454-2023-P2_resolucao
pdf: MAT2454-2023-P2_resolucao.pdf
materia: Cálculo II
codigo: MAT2454
prova: P2
conjunto: prova
versao: resolucao
ano: 2023
em_revisao: false
questoes: [MAT2454-2023-P2-Q1, MAT2454-2023-P2-Q2, MAT2454-2023-P2-Q3, MAT2454-2023-P2-Q4]
---

# Cálculo II · MAT2454 · P2 2023 · Resolução

**Segunda Prova 2023** — 4 questões discursivas. Enunciados transcritos de "MAT-2454: Soluções de exercícios selecionados" (A. Lymberopoulos e V. M. Cortes); resolução da Prisma. A pontuação não consta na fonte (2,5 por questão, como referência).

<!-- página 1 -->
## Questão 1

<!-- questao: MAT2454-2023-P2-Q1 -->

**Tópicos:** Derivadas parciais pela definição · Diferenciabilidade e classe C¹

### Enunciado

Considere a função $G : \mathbb{R}^2 \to \mathbb{R}$ dada por

$$G(x, y) = \begin{cases} ((x - 1)^2 + y^2) \sin(\frac{2x y}{(x - 1)^2 + y^2}) &\ \text{se}\ (x, y) \neq (1, 0) \\ 0 &\ \text{se}\ (x, y) = (1, 0) \end{cases}$$

**(a)** Calcule, caso existam, $\frac{\partial G}{\partial x}(1, 0)$ e $\frac{\partial G}{\partial y}(1, 0)$.

**(b)** Verifique se $G$ é diferenciável em $(1, 0)$.

### Resolução · padrão P-DIFER

**Ideia-chave.** No ponto $(1, 0)$ o denominador zera: use a definição. O fator $(x-1)^2 + y^2$ multiplicando um seno limitado é o que salva tudo.

**(a)** $G(1 + h, 0) = h^2 \sin 0 = 0$, então $G_x(1,0) = 0$. $G(1, k) = k^2 \sin(2k/k^2)$ e $|G(1,k)/k| \le |k| \to 0$, então $G_y(1,0) = 0$.

**(b)** Resto: $G(1 + h, k)/\sqrt{h^2 + k^2} = \sqrt{h^2 + k^2} \cdot \sin(\dots)$, que vai a zero (tende a 0 vezes limitado). Logo $G$ é diferenciável em $(1,0)$.

**Resposta.** (a) as duas derivadas valem $0$; (b) sim, é diferenciável

**Armadilha.** Tentar provar diferenciabilidade mostrando que $G$ é $C^1$: as derivadas parciais aqui oscilam e não são contínuas em $(1,0)$, mas $G$ é diferenciável mesmo assim. Vá pela definição.

**Checagem.** O mesmo argumento vale para qualquer $r^2 \cdot (\text{limitada})$: o resto é $O(r)$.

<!-- página 2 -->
## Questão 2

<!-- questao: MAT2454-2023-P2-Q2 -->

**Tópicos:** Plano tangente · Regra da cadeia

### Enunciado

Seja $G = G(x, y)$ uma função diferenciável em $\mathbb{R}^2$ e tal que o plano tangente ao gráfico de $G$ no ponto $(-3, 2, G(-3, 2))$ tem equação $4x + 2y + 2z + 3 = 0$.

**(a)** Verifique, justificando, que $G(-3, 2) = 5/2$ e $\nabla G(-3, 2) = (-2, -1)$.

**(b)** Considerando $F(u, v) = u v^2 G(2u - v, -3u - v)$, calcule $\frac{\partial F}{\partial u}(-1, 1)$.

### Resolução · padrão P-PLANO

**Ideia-chave.** Isolar $z$ no plano dá valor e gradiente; depois regra do produto mais regra da cadeia.

**(a)** $-12 + 4 + 2G + 3 = 0$, logo $G = 5/2$. $z = -2x - y - 3/2$, então $\nabla G = (-2, -1)$.

**(b)** $F_u = v^2 G + u v^2 (2 G_x - 3 G_y)$. Em $(-1, 1)$, o ponto de $G$ é $(-3, 2)$: $5/2 + (-1)(-4 + 3) = 7/2$.

**Resposta.** $(\partial F)/(\partial u)(-1, 1) = 7/2$

**Armadilha.** Esquecer o termo $v^2 G$ que vem da regra do produto (derivando o $u$ da frente).

**Checagem.** $(2u - v, -3u - v)$ em $(-1, 1)$ dá $(-3, 2)$ ✓, exatamente o ponto do plano.

<!-- página 2 -->
## Questão 3

<!-- questao: MAT2454-2023-P2-Q3 -->

**Tópicos:** Curvas e superfícies de nível · Regra da cadeia

### Enunciado

Uma função $F : \mathbb{R}^2 \to \mathbb{R}$ é de classe $C^1$ e satisfaz às duas afirmações abaixo:

i. A curva plana $\gamma : ]-\pi/2, \pi/2[ \to \mathbb{R}^2$ dada por $\gamma(t) = (\cos t, \tan t)$ é tal que a imagem de $\gamma$ está contida na curva de nível 2 de $F$.

ii. $F(1/u, \sqrt{1 + u}) = 4/u^2 + 2/u$, com $u \in ]0, +\infty[$.

Determine:

**(a)** a equação da reta tangente à curva $\gamma$ no ponto $(1/2, \sqrt{3})$;

**(b)** o vetor $\nabla F(1/2, \sqrt{3})$.

### Resolução · padrão P-NIVEL

**Ideia-chave.** Duas informações, duas equações para $(a, b) = \nabla F$: curva de nível (ortogonalidade) e curva no "gráfico" (derive a identidade).

**(a)** $P = \gamma(\pi/3)$; $\gamma'(t) = (-\sin t, \sec^2 t)$, $\gamma'(\pi/3) = (-\sqrt{3}/2, 4)$. Reta: $(1/2, \sqrt{3}) + \lambda(-\sqrt{3}, 8)$.

**(b)** De (i): $-\sqrt{3}/2 \, a + 4b = 0$. De (ii), derivando em $u$ e fazendo $u = 2$ (ponto $(1/2, \sqrt{3})$): $a(-1/4) + b /(2 \sqrt{3}) = -1 - 1/2 = -3/2$. Resolvendo: $a = 8$, $b = \sqrt{3}$.

**Resposta.** (a) $(x, y) = (1/2, \sqrt{3}) + \lambda(-\sqrt{3}, 8)$; (b) $\nabla F(1/2, \sqrt{3}) = (8, \sqrt{3})$

**Armadilha.** Errar o $u$ que leva ao ponto: $1/u = 1/2$ dá $u = 2$, e $\sqrt{1 + 2} = \sqrt{3}$ ✓.

**Checagem.** $\langle (8, \sqrt{3}), (-\sqrt{3}, 8) \rangle = -8 \sqrt{3} + 8 \sqrt{3} = 0$: o gradiente é ortogonal à curva de nível ✓. E (ii) em $u = 2$ dá $F = 2$, coerente com o nível 2.

<!-- página 3 -->
## Questão 4

<!-- questao: MAT2454-2023-P2-Q4 -->

**Tópicos:** Derivada direcional e gradiente

### Enunciado

Seja $F(x, y) = a \sec(x) \tan(y) + b \tan(x)$, onde $a$ e $b$ são números reais.

**(a)** Calcule $\nabla F(0, 0)$ em termos de $a$ e $b$.

**(b)** Determine $a$ e $b$ sabendo-se que, para $\vec{u} = (\sqrt{2}/2, \sqrt{2}/2)$, temos $\frac{\partial F}{\partial \vec{u}}(0, 0) = \sqrt{3} - 1$ e que, para $\vec{v} = (\sqrt{3}/2, 1/2)$, temos $\frac{\partial F}{\partial \vec{v}}(0, 0) = (\sqrt{3} - 1)/2$.

**(c)** Qual é o maior valor da derivada direcional de $F$ no ponto $(0, 0)$?

### Resolução · padrão P-DIRMAX

**Ideia-chave.** $F$ é $C^1$ perto da origem, então $(\partial F)/(\partial \vec{u}) = \langle \nabla F, \vec{u} \rangle$, e o máximo é $\|\nabla F\|$.

**(a)** $F_x = a \sec x \tan x \tan y + b \sec^2 x \to b$; $F_y = a \sec x \sec^2 y \to a$. $\nabla F(0,0) = (b, a)$.

**(b)** $\sqrt{2}/2 \, (a + b) = \sqrt{3} - 1$ e $(\sqrt{3} b + a)/2 = (\sqrt{3} - 1)/2$. Subtraindo: $b = 1 - \sqrt{2}$, $a = \sqrt{6} - 1$.

**(c)** $\|\nabla F\|^2 = (1 - \sqrt{2})^2 + (\sqrt{6} - 1)^2 = 10 - 2\sqrt{2} - 2\sqrt{6}$.

**Resposta.** (a) $(b, a)$; (b) $a = \sqrt{6} - 1$, $b = 1 - \sqrt{2}$; (c) $\sqrt{10 - 2 \sqrt{2}(1 + \sqrt{3})}$

**Armadilha.** Trocar a ordem do gradiente: a derivada em $x$ dá $b$ e a em $y$ dá $a$.

**Checagem.** $10 - 2 \sqrt{2} - 2 \sqrt{6} \approx 2,27 > 0$ ✓; o máximo vale $\approx 1,51$.
