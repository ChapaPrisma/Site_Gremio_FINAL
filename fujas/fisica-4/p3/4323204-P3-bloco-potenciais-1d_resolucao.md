---
arquivo: 4323204-P3-bloco-potenciais-1d_resolucao
pdf: 4323204-P3-bloco-potenciais-1d_resolucao.pdf
materia: Física IV
codigo: "4323204"
prova: P3
conjunto: bloco
versao: resolucao
em_revisao: true
questoes: [4323204-2023-P3-Q1, 4323204-2023-P3-Q2, 4323204-2024-P3-Q1, 4323204-2025-P3-Q2]
---

# Física IV · 4323204 · P3 · Bloco · Potenciais em 1D: poços, degraus, barreiras e contorno · Resolução

> **Resolução em revisão.** Ainda não foi conferida por um segundo revisor e pode conter erros.

Bloco de conteúdo: Potenciais em 1D: poços, degraus, barreiras e contorno. Questões de P3 de anos diferentes sobre o mesmo assunto, na ordem dos assuntos. Cada questão traz o ano e o número original.

<!-- página 1 -->
## Questão 1 · 3,0 pontos

<!-- questao: 4323204-2023-P3-Q1 -->

**Origem:** P3 2023 · questão 1

**Tópicos:** Poço de potencial infinito (1D e 2D) · Níveis de energia e fótons

### Enunciado

Considere uma partícula, de massa $m$, que se encontra em uma caixa unidimensional de largura $a$ e potencial $U(x)$ dado por:

$$U(x) = \begin{cases} 0 & \text{se } 0 \le x \le a \\ \infty & \text{se } x < 0 \text{ ou } x > a \end{cases}$$

na qual a função de onda independente do tempo é descrita por:

$$\psi_n(x) = \sqrt{\frac{2}{a}}\,\sin\!\left(\frac{n\pi}{a}x\right), \quad n = 1, 2, 3, \ldots$$

**(a)** (1,0 ponto) Calcule os valores permitidos para a energia $E_n$ da partícula.

**(b)** (1,0 ponto) Considerando que a partícula faz uma transição do nível $n = 3$ para o nível $n = 2$, calcule o comprimento de onda do fóton emitido.

**(c)** (1,0 ponto) Considerando $n = 1$, calcule a probabilidade de encontrar a partícula entre $x = a/4$ e $x = 3a/4$.

### Resolução · padrão P-POCO

**Ideia-chave.** Dentro da caixa $U = 0$: aplique $-\hbar^2/(2m)\,\psi'' = E\psi$ na $\psi_n$ dada. O fóton leva a diferença de energia entre os níveis, e a probabilidade é a integral de $|\psi_1|^2$ no trecho.

**(a)** $\dfrac{d^2\psi_n}{dx^2} = -(n\pi/a)^2\psi_n$, então

$$E_n = \frac{n^2\pi^2\hbar^2}{2ma^2} = \frac{n^2h^2}{8ma^2}$$

**(b)** $\Delta E = E_3 - E_2 = (9 - 4)h^2/(8ma^2) = 5h^2/(8ma^2)$ e $\lambda = hc/\Delta E$:

$$\lambda = \frac{8ma^2c}{5h}$$

**(c)** Com $\int \sin^2(\alpha x)\,dx = x/2 - \sin(2\alpha x)/(4\alpha)$ (formulário) e $\alpha = \pi/a$:

$$P = \frac{2}{a}\left[\frac{x}{2} - \frac{a}{4\pi}\sin\!\left(\frac{2\pi x}{a}\right)\right]_{a/4}^{3a/4} = \frac{2}{a}\left(\frac{a}{4} + \frac{a}{2\pi}\right) = \frac{1}{2} + \frac{1}{\pi} \approx 0{,}82$$

**Resposta.** (a) $E_n = n^2h^2/(8ma^2) = n^2\pi^2\hbar^2/(2ma^2)$; (b) $\lambda = 8ma^2c/(5h)$; (c) $P = 1/2 + 1/\pi \approx 0{,}82$

**Armadilha.** No (b), usar só $E_3$ em vez da diferença $E_3 - E_2$, ou errar a conversão $\pi^2\hbar^2 = h^2/4$. No (c), esquecer o fator $2/a$ da normalização ou integrar $|\psi|$ em vez de $|\psi|^2$.

**Checagem.** A metade central da caixa leva 82% da probabilidade, mais que 50%: no fundamental, $|\psi_1|^2$ tem o pico no meio ✓. Para um elétron numa caixa de 1 nm, a fórmula do (b) dá $\lambda \approx 659$ nm, luz visível: ordem de grandeza razoável.

<!-- página 2 -->
## Questão 2 · 4,5 pontos

<!-- questao: 4323204-2023-P3-Q2 -->

**Origem:** P3 2023 · questão 2

**Tópicos:** Poços finitos e paredes mistas · Condições de contorno e continuidade · Penetração na região classicamente proibida · Valores esperados ⟨x⟩ e ⟨x²⟩

### Enunciado

Uma partícula de massa $m$ e energia constante $E$ $(0 < E < U_0)$ se move em uma dimensão e está sujeita a um potencial dado por

$$U(x) = \begin{cases} U_0 & x \le 0 \\ 0 & 0 < x < L \\ +\infty & x \ge L \end{cases}$$

**(a)** (1,0 ponto) Escreva a equação de Schrödinger independente do tempo desta partícula para $x \le 0$ (região 1) e para $0 < x < L$ (região 2).

**(b)** (1,0 ponto) Considere a lista de funções de onda abaixo, onde $A$, $B$, $C$ e $D$ são constantes. Desta lista, escolha a função de onda compatível com cada uma das regiões: região 1 $(x \le 0)$, região 2 $(0 < x < L)$ e região 3 $(x \ge L)$. Determine $k$ e $\gamma$ e justifique sua resposta.

- $\psi = \text{constante}$
- $\psi = 0$
- $\psi = Ae^{\gamma x} + Be^{-\gamma x}$
- $\psi = Ae^{\gamma x}$
- $\psi = Be^{-\gamma x}$
- $\psi = C\sin kx + D\cos kx$
- $\psi = C\sin kx$
- $\psi = D\cos kx$

**(c)** (1,0 ponto) Escreva as condições de continuidade da função de onda e de sua derivada nas regiões (1) e (2) e expresse a condição de contorno que a função de onda deve satisfazer em $x = L$.

**(d)** (1,0 ponto) Qual é a probabilidade da partícula ser encontrada na região 1? Calcule o valor esperado da posição $\langle x\rangle$ na região 1.

**(e)** (0,5 ponto) Faça um esboço da função de onda da partícula para o estado fundamental.

### Resolução · padrão P-REGIOES

**Ideia-chave.** Em cada região, compare $E$ com $U$: onde $E < U$ a solução é exponencial e só fica a que não explode; onde $E > U$ ela oscila; onde $U = \infty$ ela é zero. Depois costure: $\psi$ é sempre contínua, e $\psi'$ só onde o salto de $U$ é finito.

**(a)** Região 1: $-\hbar^2/(2m)\,\psi_1'' + U_0\psi_1 = E\psi_1$, ou $\psi_1'' = \gamma^2\psi_1$ com $\gamma^2 = 2m(U_0 - E)/\hbar^2$. Região 2: $-\hbar^2/(2m)\,\psi_2'' = E\psi_2$, ou $\psi_2'' = -k^2\psi_2$ com $k^2 = 2mE/\hbar^2$.

**(b)** Região 1: a geral é $Ae^{\gamma x} + Be^{-\gamma x}$, mas $e^{-\gamma x}$ explode quando $x \to -\infty$; então $B = 0$ e $\psi_1 = Ae^{\gamma x}$. Região 2: $\psi_2 = C\sin kx + D\cos kx$ (nenhum termo cai, porque a parede em $x = 0$ é finita). Região 3: $U = \infty$, então $\psi_3 = 0$.

$$\gamma = \frac{\sqrt{2m(U_0 - E)}}{\hbar}, \quad k = \frac{\sqrt{2mE}}{\hbar}$$

**(c)** Em $x = 0$: $\psi_1(0) = \psi_2(0) \Rightarrow A = D$ e $\psi_1'(0) = \psi_2'(0) \Rightarrow \gamma A = kC$. Em $x = L$ (parede infinita, só $\psi$ contínua): $\psi_2(L) = 0 \Rightarrow C\sin kL + D\cos kL = 0$.

**(d)**

$$P_1 = \int_{-\infty}^{0} |A|^2\, e^{2\gamma x}\,dx = \frac{|A|^2}{2\gamma}$$

$$\int_{-\infty}^{0} x\,|\psi_1|^2\,dx = \frac{|A|^2}{(2\gamma)^2}\int_{-\infty}^{0} ue^{u}\,du = -\frac{|A|^2}{4\gamma^2} < 0$$

com $u = 2\gamma x$ e $\int_{-\infty}^{0} ue^{u}\,du = -1$ (formulário). É o que o gabarito chama de valor esperado na região 1. Se a pergunta for a posição média **dado que** a partícula está na região 1, divida por $P_1$: $-1/(2\gamma)$.

**(e)** Na região 2, um arco de seno sem nó interno, que começa positivo em $x = 0$ e chega a zero em $x = L$; na região 1, uma cauda exponencial que decai para a esquerda, emendada sem bico em $x = 0$; na região 3, zero.

> **Figura (esboço do item e).** Potencial em degrau: à esquerda de $x = 0$ a linha do potencial está na altura $U = U_0$; entre $0$ e $L$ o potencial é zero; em $x = L$ há uma parede vertical marcada $U = \infty$. A curva $\psi(x)$ é uma cauda exponencial perto de zero à esquerda (rotulada "cauda que decai"), que sobe suavemente ao cruzar $x = 0$, forma um único arco positivo com máximo no interior do poço e chega a zero exatamente em $x = L$; depois de $L$, $\psi = 0$. No eixo horizontal estão marcados $0$, $L$ e $x$.

**Resposta.** (b) $\psi_1 = Ae^{\gamma x}$, $\psi_2 = C\sin kx + D\cos kx$, $\psi_3 = 0$, com $\gamma = \sqrt{2m(U_0 - E)}/\hbar$ e $k = \sqrt{2mE}/\hbar$; (c) $A = D$, $\gamma A = kC$, $C\sin kL + D\cos kL = 0$; (d) $P_1 = |A|^2/(2\gamma)$ e $\int x\,|\psi_1|^2\,dx = -|A|^2/(4\gamma^2)$; (e) esboço acima

**Armadilha.** Exigir $\psi'$ contínua em $x = L$: na parede infinita só vale $\psi(L) = 0$, e a derivada salta. Outro erro: ficar com $Be^{-\gamma x}$ na região 1, que explode quando $x \to -\infty$. Qual exponencial sobrevive depende de que lado fica a região.

**Checagem.** Dimensão: $\gamma$ é 1/comprimento e $|A|^2$ também, então $|A|^2/(2\gamma)$ é adimensional ✓. A média dá negativa numa região toda em $x \le 0$ ✓. Juntando as três equações do (c): $k\cot kL = -\gamma$, a condição que quantiza $E$ (usada para desenhar o esboço).

**Nota do transcritor.** No original, “pontecial” (corrigido). O gabarito oficial responde o item (d) em termos de $|A|^2$, sem normalizar a função inteira; seguimos o mesmo critério. O esboço do item (e) foi redesenhado por nós a partir da solução exata com $U_0$ grande.

<!-- página 4 -->
## Questão 3 · 3,0 pontos

<!-- questao: 4323204-2024-P3-Q1 -->

**Origem:** P3 2024 · questão 1

**Tópicos:** Poços finitos e paredes mistas · Condições de contorno e continuidade · Penetração na região classicamente proibida

### Enunciado

Um elétron é confinado pelo potencial

$$U(x) = \begin{cases} U_1 \ \text{se } x < 0 & \text{(Região I)} \\ 0 \ \text{se } 0 \le x < L & \text{(Região II)} \\ U_2 \ \text{se } x \ge L & \text{(Região III)} \end{cases}$$

onde $U_2 > U_1$. A solução geral para a função de onda do elétron é dada por $\Psi(x,t) = \exp\!\left(-\frac{i}{\hbar}Et\right)\varphi(x)$, onde

$$\varphi(x) = \left\{\begin{array}{lll} \varphi_{\text{I}} = Ae^{-\gamma_1 x} + Be^{\gamma_1 x} & \gamma_1^2 = \dfrac{2m_0(U_1 - E)}{\hbar^2} & \text{se } x < 0 \\ \varphi_{\text{II}} = C\cos kx + D\sin kx & k^2 = \dfrac{2m_0E}{\hbar^2} & \text{se } 0 \le x < L \\ \varphi_{\text{III}} = Fe^{-\gamma_2 x} + Ge^{\gamma_2 x} & \gamma_2^2 = \dfrac{2m_0(U_2 - E)}{\hbar^2} & \text{se } x \ge L \end{array}\right.$$

$A$, $B$, $C$, $D$, $F$ e $G$ são constantes reais, e $E$ $(0 < E < U_1)$ é a energia do elétron.

**(a)** (1,0 ponto) Encontre os valores das constantes $A$ e $G$. Justifique.

**(b)** (1,0 ponto) Escreva as condições de continuidade da função de onda e de sua derivada em $x = 0$ e $x = L$.

**(c)** (1,0 ponto) Determine a probabilidade, $P_{\text{III}}$, de encontrar o elétron na região III, em termos de $L$, $F$ e $\gamma_2$.

### Resolução · padrão P-CONTORNO

**Ideia-chave.** Mesmo roteiro do poço: nas regiões laterais $E < U$, a solução é exponencial e só sobrevive a que decai para longe do poço. As duas paredes são finitas, então $\varphi$ e $\varphi'$ são contínuas nas duas fronteiras.

**(a)** Em $x \to -\infty$, $e^{-\gamma_1 x} \to \infty$: $A = 0$. Em $x \to +\infty$, $e^{\gamma_2 x} \to \infty$: $G = 0$.

**(b)** Em $x = 0$: $\varphi_{\text{I}}(0) = \varphi_{\text{II}}(0) \Rightarrow B = C$ e $\varphi_{\text{I}}'(0) = \varphi_{\text{II}}'(0) \Rightarrow \gamma_1 B = kD$.

Em $x = L$: $C\cos kL + D\sin kL = Fe^{-\gamma_2 L}$ e $-kC\sin kL + kD\cos kL = -\gamma_2 Fe^{-\gamma_2 L}$.

**(c)**

$$P_{\text{III}} = \int_L^\infty F^2 e^{-2\gamma_2 x}\,dx = \frac{F^2 e^{-2\gamma_2 L}}{2\gamma_2}$$

**Resposta.** (a) $A = G = 0$; (b) $B = C$, $\gamma_1 B = kD$, $C\cos kL + D\sin kL = Fe^{-\gamma_2 L}$, $-kC\sin kL + kD\cos kL = -\gamma_2 Fe^{-\gamma_2 L}$; (c) $P_{\text{III}} = F^2 e^{-2\gamma_2 L}/(2\gamma_2)$

**Armadilha.** No (c), integrar de $0$ a $\infty$ e perder o fator $e^{-2\gamma_2 L}$: a região III começa em $x = L$. No (a), zerar $B$ e $F$ por reflexo: quem explode é o termo cujo expoente cresce do lado daquela região.

**Checagem.** Se $U_2 \to \infty$, então $\gamma_2 \to \infty$ e $P_{\text{III}} \to 0$: a parede vira impenetrável ✓. Unidades: $F^2$ é 1/comprimento e $1/\gamma_2$ é comprimento, então $P_{\text{III}}$ é adimensional ✓.

<!-- página 5 -->
## Questão 4 · 3,5 pontos

<!-- questao: 4323204-2025-P3-Q2 -->

**Origem:** P3 2025 · questão 2

**Tópicos:** Degraus e barreiras de potencial · Condições de contorno e continuidade

### Enunciado

Uma partícula de massa $m$ e energia $E < U_0$ se aproxima da barreira de potencial $U(x)$ mostrada na figura.

> **Figura.** Gráfico de $U(x)$ em três regiões. Região 1 ($x < 0$): $U = 0$. Região 2 (de $x = 0$ até $x = L$): degrau de altura $U_0$. Região 3 ($x > L$): parede vertical, potencial infinito. Uma linha horizontal marca o nível da energia $E$, abaixo de $U_0$ (rótulo "E<U₀"). Uma linha tracejada vertical marca $x = L$. As regiões estão numeradas 1, 2 e 3 abaixo do eixo, e o eixo horizontal é $x$, com $L$ marcado.

**(a)** (1,0 ponto) Escreva a equação de Schrödinger para a partícula na região 1 $(-\infty < x \le 0)$ e determine a solução geral $\psi_1(x)$ nessa região.

**(b)** (1,0 ponto) Escreva a equação de Schrödinger para a partícula na região 2 $(0 \le x \le L)$ e determine a solução geral $\psi_2(x)$ nessa região.

**(c)** (0,5 ponto) Considerando que $U(x) = \infty$ para $x > L$, qual é a função de onda $\psi_3(x)$ na região 3 $(x \ge L)$? Escreva a condição de contorno apropriada em $x = L$ relacionando $\psi_2$ e $\psi_3$.

**(d)** (1,0 ponto) Escreva as condições de contorno apropriadas em $x = 0$ relacionando $\psi_1$ e $\psi_2$.

### Resolução · padrão P-CONTORNO

**Ideia-chave.** Região 1 é livre $(U = 0 < E)$: ondas planas indo e voltando. Região 2 é proibida $(E < U_0)$: exponenciais, e as duas ficam, porque a região é finita. Região 3 tem $U = \infty$: $\psi_3 = 0$, e em $x = L$ só $\psi$ (não $\psi'$) precisa ser contínua.

**(a)** $-\hbar^2/(2m)\,\psi_1'' = E\psi_1 \Rightarrow \psi_1'' = -k^2\psi_1$, com $k = \sqrt{2mE}/\hbar$:

$$\psi_1(x) = Ae^{ikx} + Be^{-ikx}$$

**(b)** $-\hbar^2/(2m)\,\psi_2'' + U_0\psi_2 = E\psi_2 \Rightarrow \psi_2'' = \alpha^2\psi_2$, com $\alpha = \sqrt{2m(U_0 - E)}/\hbar$:

$$\psi_2(x) = Ce^{\alpha x} + De^{-\alpha x}$$

**(c)** $\psi_3 = 0$ e $\psi_2(L) = \psi_3(L) = 0$: $Ce^{\alpha L} + De^{-\alpha L} = 0$, ou seja, $D = -Ce^{2\alpha L}$ e $\psi_2 = C\left[e^{\alpha x} - e^{-\alpha(x - 2L)}\right]$.

**(d)** Em $x = 0$, $\psi$ e $\psi'$ contínuas:

$$A + B = C + D = C(1 - e^{2\alpha L}), \quad ik(A - B) = \alpha(C - D) = \alpha C(1 + e^{2\alpha L})$$

**Resposta.** (a) $\psi_1 = Ae^{ikx} + Be^{-ikx}$, $k = \sqrt{2mE}/\hbar$; (b) $\psi_2 = Ce^{\alpha x} + De^{-\alpha x}$, $\alpha = \sqrt{2m(U_0 - E)}/\hbar$; (c) $\psi_3 = 0$ e $\psi_2(L) = 0$, ou $D = -Ce^{2\alpha L}$; (d) $A + B = C + D$ e $ik(A - B) = \alpha(C - D)$

**Armadilha.** Descartar uma das exponenciais na região 2 “porque explode”: a região vai só de 0 a $L$, nada explode. E não imponha $\psi_2'(L) = 0$: na parede infinita a derivada não precisa ser contínua.

**Checagem.** Resolvendo o (d) para $B/A$, dá $|B/A| = 1$: com a parede infinita atrás, toda a onda volta (reflexão total), como deve ser. Conferido numericamente.

## Origem

Prova original: arquivo compartilhado por alunos no Polishare. Transcrição e resolução próprias. Feito por alunos. Não é gabarito oficial.
