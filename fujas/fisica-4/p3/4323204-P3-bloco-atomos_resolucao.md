---
arquivo: 4323204-P3-bloco-atomos_resolucao
pdf: 4323204-P3-bloco-atomos_resolucao.pdf
materia: Física IV
codigo: "4323204"
prova: P3
conjunto: bloco
versao: resolucao
em_revisao: true
questoes: [4323204-2023-P3-Q3, 4323204-2024-P3-Q3, 4323204-2025-P3-Q3]
---

# Física IV · 4323204 · P3 · Bloco · Átomo de hidrogênio, números quânticos e estrutura atômica · Resolução

> **Resolução em revisão.** Ainda não foi conferida por um segundo revisor e pode conter erros.

Bloco de conteúdo: Átomo de hidrogênio, números quânticos e estrutura atômica. Questões de P3 de anos diferentes sobre o mesmo assunto, na ordem dos assuntos. Cada questão traz o ano e o número original.

<!-- página 1 -->
## Questão 1 · 2,5 pontos

<!-- questao: 4323204-2023-P3-Q3 -->

**Origem:** P3 2023 · questão 3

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

<!-- página 2 -->
## Questão 2 · 4,0 pontos

<!-- questao: 4323204-2024-P3-Q3 -->

**Origem:** P3 2024 · questão 3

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

<!-- página 3 -->
## Questão 3 · 3,5 pontos

<!-- questao: 4323204-2025-P3-Q3 -->

**Origem:** P3 2025 · questão 3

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
