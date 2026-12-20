---
arquivo: 4323204-P3-avulsas_resolucao
pdf: 4323204-P3-avulsas_resolucao.pdf
materia: Física IV
codigo: "4323204"
prova: P3
conjunto: avulsas
versao: resolucao
em_revisao: true
questoes: [4323204-2023-P3-Q1, 4323204-2023-P3-Q2, 4323204-2023-P3-Q3, 4323204-2024-P3-Q1, 4323204-2024-P3-Q2, 4323204-2024-P3-Q3, 4323204-2025-P3-Q1, 4323204-2025-P3-Q2, 4323204-2025-P3-Q3]
---

# Física IV · 4323204 · P3 · Simulado · Resolução

> **Resolução em revisão.** Ainda não foi conferida por um segundo revisor e pode conter erros.

Questões avulsas para o simulado. Cada questão começa numa página nova.

<!-- página 2 -->
## P3 2023 · questão 1 · 3,0 pontos

<!-- questao: 4323204-2023-P3-Q1 -->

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

<!-- página 4 -->
## P3 2023 · questão 2 · 4,5 pontos

<!-- questao: 4323204-2023-P3-Q2 -->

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

<!-- página 6 -->
## P3 2023 · questão 3 · 2,5 pontos

<!-- questao: 4323204-2023-P3-Q3 -->

**Tópicos:** Hidrogênio 1s: normalização, ⟨r⟩ e probabilidades · Números quânticos e momento angular

### Enunciado

Considere a função de onda independente do tempo, $\psi = \psi(r, \theta, \varphi)$, para o elétron de um átomo de hidrogênio:

$$\psi = A\left(\frac{1}{a_0}\right)^{3/2} e^{-r/a_0},$$

onde $a_0$ é denominado raio de Bohr.

**(a)** (1,0 ponto) Calcule o valor esperado do raio $\langle r\rangle$ nesse estado em termos do raio de Bohr e da constante $A$.

**(b)** (1,0 ponto) Calcule a constante de normalização $A$.

**(c)** (0,5 ponto) Para esse estado, calcule o módulo do momento angular orbital.

### Resolução · padrão P-1S

**Ideia-chave.** Função só de $r$: o elemento de volume vira $dV = 4\pi r^2\,dr$, e toda integral cai em $\int_0^\infty x^n e^{-x}\,dx = n!$ com $x = 2r/a_0$. Sem dependência angular, $\ell = 0$.

**(a)** $|\psi|^2 = A^2 a_0^{-3} e^{-2r/a_0}$:

$$\langle r\rangle = \frac{4\pi A^2}{a_0^3}\int_0^\infty r^3 e^{-2r/a_0}\,dr = \frac{4\pi A^2}{a_0^3}\left(\frac{a_0}{2}\right)^4 \cdot 3! = \frac{3\pi a_0 A^2}{2}$$

**(b)**

$$1 = \frac{4\pi A^2}{a_0^3}\int_0^\infty r^2 e^{-2r/a_0}\,dr = \frac{4\pi A^2}{a_0^3}\left(\frac{a_0}{2}\right)^3 \cdot 2! = \pi A^2 \Rightarrow A = \frac{1}{\sqrt{\pi}}$$

Com esse $A$, $\langle r\rangle = 3a_0/2$.

**(c)** É o estado $1s$: $n = 1$, $\ell = 0$, $m_\ell = 0$. Então $L = \sqrt{\ell(\ell + 1)}\,\hbar = 0$.

**Resposta.** (a) $\langle r\rangle = 3\pi a_0 A^2/2$ (com $A$ normalizado, $3a_0/2$); (b) $A = 1/\sqrt{\pi}$; (c) $L = 0$

**Armadilha.** Esquecer o $4\pi r^2$ do $dV$ e integrar só $|\psi|^2\,dr$. Ou responder $L = \hbar$, o valor do modelo de Bohr para $n = 1$: na mecânica quântica o $1s$ tem $\ell = 0$.

**Checagem.** $\langle r\rangle = 1{,}5\,a_0$ é maior que o raio mais provável ($a_0$): a cauda exponencial puxa a média para fora ✓. Unidades: $\langle r\rangle$ sai proporcional a $a_0$, um comprimento ✓.

<!-- página 7 -->
## P3 2024 · questão 1 · 3,0 pontos

<!-- questao: 4323204-2024-P3-Q1 -->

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

<!-- página 9 -->
## P3 2024 · questão 2 · 3,0 pontos

<!-- questao: 4323204-2024-P3-Q2 -->

**Tópicos:** Normalização da função de onda · Estados estacionários: energia e U(x) · Valores esperados ⟨x⟩ e ⟨x²⟩ · Princípio da incerteza · Oscilador harmônico (gaussiana)

### Enunciado

Uma partícula de massa $m$ encontra-se no estado estacionário cuja função de onda é dada por

$$\Psi(x,t) = Ae^{-(bmx^2)/\hbar}e^{-ibt},$$

com $A$ e $b$ constantes positivas e reais.

**(a)** (1,0 ponto) Determine a constante $A$.

**(b)** (1,0 ponto) Neste estado, determine a energia $E$ da partícula.

**(c)** (1,0 ponto) Calcule $\langle x\rangle$ (valor médio da posição $x$) e $\langle x^2\rangle$. Usando a relação $\Delta x = \sqrt{\langle x^2\rangle - \langle x\rangle^2}$, determine a incerteza $\Delta x$. A partir do princípio de incerteza, determine a incerteza mínima para o momento da partícula.

### Resolução · padrão P-GAUSS

**Ideia-chave.** Estado estacionário tem a forma $\psi(x)e^{-iEt/\hbar}$: a energia sai direto da fase no tempo. O resto é integral gaussiana do formulário, com $\alpha = 2bm/\hbar$ (o módulo ao quadrado dobra o expoente).

**(a)** $|\Psi|^2 = A^2e^{-2bmx^2/\hbar}$, então $\alpha = 2bm/\hbar$:

$$A^2\sqrt{\frac{\pi}{\alpha}} = 1 \Rightarrow A = \left(\frac{2bm}{\pi\hbar}\right)^{1/4}$$

**(b)** $e^{-ibt} = e^{-iEt/\hbar} \Rightarrow E = b\hbar$.

**(c)** $\langle x\rangle = 0$: integrando ímpar em intervalo simétrico.

$$\langle x^2\rangle = A^2 \cdot \frac{1}{2}\sqrt{\pi}\,\alpha^{-3/2} = \frac{1}{2\alpha} = \frac{\hbar}{4bm}, \quad \Delta x = \frac{1}{2}\sqrt{\frac{\hbar}{bm}}$$

$$\Delta p_x \ge \frac{\hbar}{2\Delta x} = \sqrt{bm\hbar}$$

**Resposta.** (a) $A = (2bm/(\pi\hbar))^{1/4}$; (b) $E = b\hbar$; (c) $\langle x\rangle = 0$, $\langle x^2\rangle = \hbar/(4bm)$, $\Delta x = \frac{1}{2}\sqrt{\hbar/(bm)}$, $\Delta p_{\text{mín}} = \sqrt{bm\hbar}$

**Armadilha.** Usar $\alpha = bm/\hbar$ (o expoente de $\Psi$) na integral: a densidade é $|\Psi|^2$, e o expoente dobra. Também é comum esquecer a raiz quarta em $A$ ou o fator $1/2$ em $\Delta p \ge \hbar/(2\Delta x)$.

**Checagem.** É o fundamental do oscilador harmônico com $\omega = 2b$: $e^{-m\omega x^2/(2\hbar)}$ e $E = \hbar\omega/2 = b\hbar$ ✓. A gaussiana tem incerteza mínima: o $\Delta p$ calculado direto ($\langle p^2\rangle = bm\hbar$) bate com o limite.

<!-- página 10 -->
## P3 2024 · questão 3 · 4,0 pontos

<!-- questao: 4323204-2024-P3-Q3 -->

**Tópicos:** Densidade radial e raio mais provável · Números quânticos e momento angular · Níveis de energia e fótons

### Enunciado

O estado fundamental eletrônico do átomo de hidrogênio (H) é dado pela função de onda $\Psi(r,t) = \exp\!\left(-\frac{i}{\hbar}Et\right)\varphi(r)$, onde $E = -13{,}6$ eV,

$$\varphi(r) = \frac{e^{-r/a_B}}{\sqrt{\pi a_B^3}},$$

e $a_B = 0{,}0529$ nm é o raio de Bohr. Para este estado fundamental,

**(a)** (1,0 ponto) Calcule a função densidade de probabilidade radial $P(r)$ de encontrar o elétron em torno do núcleo.

**(b)** (1,0 ponto) Calcule a distância, medida a partir do centro do núcleo, onde a probabilidade radial de encontrar o elétron é máxima.

**(c)** (1,0 ponto) No modelo de Bohr, o elétron realiza uma órbita circular de raio $a_B$ e possui momento angular igual a $\hbar$ no estado fundamental. Na mecânica quântica, qual o momento angular orbital do elétron neste mesmo estado, e qual o significado de $a_B$?

**(d)** (1,0 ponto) Suponha agora que um elétron realiza uma transição do nível $n = 2$ para o estado fundamental $(n = 1)$. Calcule a energia do fóton emitido em elétron-volt.

### Resolução · padrão P-RADIAL

**Ideia-chave.** A densidade radial é a probabilidade numa casca de raio $r$: $P(r)\,dr = |\varphi|^2\,4\pi r^2\,dr$. O máximo sai de $dP/dr = 0$. O fóton leva $E_2 - E_1$, com $E_n = -13{,}6/n^2$ eV.

**(a)**

$$P(r) = 4\pi r^2\,|\varphi|^2 = \frac{4r^2}{a_B^3}e^{-2r/a_B}$$

**(b)**

$$\frac{dP}{dr} = \frac{4}{a_B^3}e^{-2r/a_B}\left(2r - \frac{2r^2}{a_B}\right) = 0 \Rightarrow r = a_B = 0{,}0529\ \text{nm}$$

($r = 0$ é mínimo: $P(0) = 0$.)

> **Figura.** Gráfico de $P(r)\cdot a_B$ (eixo vertical, de 0 a 0,6) contra $r/a_B$ (eixo horizontal, de 0 a 6). A curva parte de zero na origem, sobe até o máximo de cerca de 0,54 em $r/a_B = 1$ (ponto marcado, linha tracejada vertical, rótulo "máximo em $r = a_B$") e decai em cauda longa, quase zero perto de $r/a_B = 6$. Uma linha pontilhada vertical em $r/a_B = 1{,}5$ marca $\langle r\rangle = 1{,}5\,a_B$. Legenda: "Densidade radial do estado 1s: zero no núcleo (a casca tem volume nulo), máximo em r = a_B e média 1,5 a_B, puxada pela cauda."

**(c)** O estado fundamental é $1s$: $\ell = 0$, então $L = \sqrt{\ell(\ell + 1)}\,\hbar = 0$, e não $\hbar$. O raio $a_B$ deixa de ser o raio de uma órbita e passa a ser a distância mais provável entre o elétron e o núcleo (o máximo de $P(r)$).

**(d)**

$$E_\gamma = E_2 - E_1 = -\frac{13{,}6}{4} + 13{,}6 = 10{,}2\ \text{eV}$$

**Resposta.** (a) $P(r) = 4r^2e^{-2r/a_B}/a_B^3$; (b) $r = a_B = 0{,}0529$ nm; (c) $L = 0$, e $a_B$ é a distância mais provável; (d) $10{,}2$ eV

**Armadilha.** Maximizar $|\varphi|^2$ em vez de $P(r)$: $|\varphi|^2$ é máximo em $r = 0$, mas ali a casca tem volume zero. No (c), repetir o $L = \hbar$ de Bohr.

**Checagem.** $\int_0^\infty P(r)\,dr = 1$ com $\int_0^\infty x^2e^{-x}\,dx = 2$ ✓. $10{,}2$ eV dá $\lambda = hc/E \approx 122$ nm, a linha Lyman-α, no ultravioleta ✓.

<!-- página 12 -->
## P3 2025 · questão 1 · 3,0 pontos

<!-- questao: 4323204-2025-P3-Q1 -->

**Tópicos:** Normalização da função de onda · Estados estacionários: energia e U(x) · Valores esperados ⟨x⟩ e ⟨x²⟩ · Princípio da incerteza · Oscilador harmônico (gaussiana)

### Enunciado

Uma partícula de massa $m$ encontra-se no estado

$$\Psi(x,t) = A\exp\!\left[-a\left(\frac{mx^2}{\hbar} + it\right)\right],$$

com $A$ e $a$ constantes positivas e reais.

**(a)** (0,5 ponto) Determine a constante $A$.

**(b)** (1,0 ponto) Para qual energia potencial $U(x)$, a função $\Psi(x,t)$ satisfaz a equação de Schrödinger?

**(c)** (0,5 ponto) Calcule $\langle x\rangle$ (valor médio da posição $x$) e $\langle x^2\rangle$.

**(d)** (1,0 ponto) Usando a relação $\Delta x = \sqrt{\langle x^2\rangle - \langle x\rangle^2}$, determine a incerteza $\Delta x$. A partir do princípio de incerteza, determine a incerteza mínima para o momento da partícula.

### Resolução · padrão P-GAUSS

**Ideia-chave.** É a 2024 Q2 com $b \to a$ e um item novo: achar $U(x)$. Para isso, substitua $\Psi$ na equação de Schrödinger dependente do tempo e isole $U$; como a igualdade vale para todo $x$ e $t$, o $\Psi$ cancela.

**(a)** $|\Psi|^2 = A^2e^{-2amx^2/\hbar}$, $\alpha = 2am/\hbar$: $A = (2am/(\pi\hbar))^{1/4}$.

**(b)** $\partial_t\Psi = -ia\Psi$ e $\partial_x^2\Psi = \left[-\frac{2am}{\hbar} + \left(\frac{2amx}{\hbar}\right)^2\right]\Psi$. Em $i\hbar\,\partial_t\Psi = -\hbar^2/(2m)\,\partial_x^2\Psi + U\Psi$:

$$a\hbar = a\hbar - 2a^2mx^2 + U(x) \Rightarrow U(x) = 2a^2mx^2$$

**(c)** $\langle x\rangle = 0$ (integrando ímpar) e $\langle x^2\rangle = 1/(2\alpha) = \hbar/(4am)$.

**(d)**

$$\Delta x = \frac{1}{2}\sqrt{\frac{\hbar}{am}}, \quad \Delta p_x \ge \frac{\hbar}{2\Delta x} = \sqrt{am\hbar}$$

**Resposta.** (a) $A = (2am/(\pi\hbar))^{1/4}$; (b) $U(x) = 2a^2mx^2$; (c) $\langle x\rangle = 0$, $\langle x^2\rangle = \hbar/(4am)$; (d) $\Delta x = \frac{1}{2}\sqrt{\hbar/(am)}$, $\Delta p_{\text{mín}} = \sqrt{am\hbar}$

**Armadilha.** No (b), derivar $e^{-amx^2/\hbar}$ duas vezes e esquecer o termo constante $-2am/\hbar$ que vem da regra do produto: é ele que cancela com a energia $a\hbar$. Sem ele, o $U$ sai com uma constante errada.

**Checagem.** $U = \frac{1}{2}m(2a)^2x^2$: oscilador com $\omega = 2a$, cuja energia fundamental $\hbar\omega/2 = a\hbar$ é a mesma que a fase $e^{-iat}$ dá ✓.

<!-- página 13 -->
## P3 2025 · questão 2 · 3,5 pontos

<!-- questao: 4323204-2025-P3-Q2 -->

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

<!-- página 15 -->
## P3 2025 · questão 3 · 3,5 pontos

<!-- questao: 4323204-2025-P3-Q3 -->

**Tópicos:** Hidrogênio 1s: normalização, ⟨r⟩ e probabilidades · Números quânticos e momento angular · Exclusão de Pauli e camadas · Níveis de energia e fótons

### Enunciado

**(I)** A função de onda do elétron no átomo de hidrogênio, no estado $1s$, é

$$\psi_{100}(r, \theta, \varphi) = \sqrt{\frac{1}{\pi a_0^3}}\,e^{-r/a_0},$$

onde $a_0$ é o raio de Bohr.

**(a)** (0,5 ponto) Neste estado, qual é o valor do momento angular orbital? Justifique.

**(b)** (1,0 ponto) Calcule a probabilidade de se encontrar o elétron a uma distância maior do que $a_0$.

**(II)** Considere um átomo de Lítio (Li) com $Z = 3$ não ionizado.

**(c)** (0,5 ponto) Quantos elétrons encontram-se na camada K $(n = 1)$ e na camada L $(n = 2)$ do Li, no estado fundamental? Justifique sua resposta.

**(d)** (1,0 ponto) Suponha que o elétron de valência do Li seja excitado para um estado da camada M $(n = 3)$. Quantos estados quânticos diferentes o elétron poderia ocupar nessa camada? Quais seriam seus possíveis números quânticos?

**(e)** (0,5 ponto) Considerando que o elétron nas camadas L e M esteja submetido ao campo Coulombiano do núcleo blindado pelos dois elétrons da camada K, estime a energia do fóton emitido numa transição da camada M para a camada L no átomo de Li.

### Resolução · padrão P-1S

**Ideia-chave.** (I) Sem dependência angular, $\ell = 0$. A probabilidade é a integral de $P(r)$ de $a_0$ a $\infty$, que vira a integral do formulário $\int_d^\infty x^2e^{-x}\,dx$ com $d = 2$. (II) Pauli: um elétron por conjunto $(n, \ell, m_\ell, m_s)$, e a camada $n$ comporta $2n^2$. Blindagem total: $Z_{\text{ef}} = 3 - 2 = 1$, um “hidrogênio”.

**(a)** $\psi_{100}$: $n = 1$, $\ell = 0$, $m_\ell = 0$. Então $L = \sqrt{\ell(\ell + 1)}\,\hbar = 0$.

**(b)** Com $x = 2r/a_0$:

$$P(r > a_0) = \frac{4}{a_0^3}\int_{a_0}^\infty r^2e^{-2r/a_0}\,dr = \frac{1}{2}\int_2^\infty x^2e^{-x}\,dx = \frac{1}{2}(4 + 4 + 2)e^{-2} = \frac{5}{e^2} \approx 0{,}68$$

> **Figura.** Gráfico de $P(r)\cdot a_0$ (eixo vertical, de 0 a 0,6) contra $r/a_0$ (eixo horizontal, de 0 a 6), com a curva da densidade radial do estado 1s: parte de zero, máximo de cerca de 0,54 em $r/a_0 = 1$ e cauda que decai até quase zero em 6. A área sob a curva à direita de $r/a_0 = 1$ está sombreada, com o rótulo "área = 5/e² ≈ 0,68". Legenda: "A probabilidade de achar o elétron além de a0 é a área sob P(r) à direita de a0: 5/e² ≈ 0,68."

**(c)** A camada K $(n = 1)$ só tem $\ell = 0$, $m_\ell = 0$ e $m_s = \pm 1/2$: dois estados, dois elétrons. O terceiro vai para a camada L, no $2s$ $(n = 2, \ell = 0)$. K: 2 elétrons; L: 1.

**(d)** Em $n = 3$: $\ell = 0$ (1 valor de $m_\ell$), $\ell = 1$ (3 valores) e $\ell = 2$ (5 valores), 9 orbitais, cada um com $m_s = \pm 1/2$: $2 \cdot 3^2 = 18$ estados $(3, \ell, m_\ell, m_s)$, com $\ell = 0, 1, 2$, $-\ell \le m_\ell \le \ell$ e $m_s = \pm 1/2$.

**(e)** $Z_{\text{ef}} = 1$: $E_n = -13{,}6/n^2$ eV.

$$hf = 13{,}6\left(\frac{1}{4} - \frac{1}{9}\right) = 13{,}6 \cdot \frac{5}{36} \approx 1{,}9\ \text{eV}$$

**Resposta.** (a) $L = 0$ $(\ell = 0)$; (b) $5/e^2 \approx 0{,}68$; (c) K: 2 elétrons, L: 1; (d) 18 estados, $\ell = 0, 1, 2$, $m_\ell = -\ell, \ldots, \ell$, $m_s = \pm 1/2$; (e) $hf \approx 1{,}9$ eV

**Armadilha.** No (e), usar $Z = 3$ $(E_n = -9 \cdot 13{,}6/n^2)$, o que daria 17 eV: os dois elétrons da camada K blindam duas cargas do núcleo. No (d), contar 9 (só os orbitais) e esquecer o spin.

**Checagem.** Mais da metade da probabilidade fica além de $a_0$ (68%), coerente com $\langle r\rangle = 1{,}5\,a_0 > a_0$ ✓. Com $Z_{\text{ef}} = 1$, a transição $3 \to 2$ é a do hidrogênio: $\lambda \approx 656$ nm, a linha vermelha H-α ✓.

## Origem

Prova original: arquivo compartilhado por alunos no Polishare. Transcrição e resolução próprias. Feito por alunos. Não é gabarito oficial.
