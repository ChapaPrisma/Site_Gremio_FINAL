---
arquivo: 4323204-P3-bloco-funcao-de-onda_resolucao
pdf: 4323204-P3-bloco-funcao-de-onda_resolucao.pdf
materia: Física IV
codigo: "4323204"
prova: P3
conjunto: bloco
versao: resolucao
em_revisao: true
questoes: [4323204-2024-P3-Q2, 4323204-2025-P3-Q1]
---

# Física IV · 4323204 · P3 · Bloco · Função de onda: normalização, energia, valores esperados e incerteza · Resolução

> **Resolução em revisão.** Ainda não foi conferida por um segundo revisor e pode conter erros.

Bloco de conteúdo: Função de onda: normalização, energia, valores esperados e incerteza. Questões de P3 de anos diferentes sobre o mesmo assunto, na ordem dos assuntos. Cada questão traz o ano e o número original.

<!-- página 1 -->
## Questão 1 · 3,0 pontos

<!-- questao: 4323204-2024-P3-Q2 -->

**Origem:** P3 2024 · questão 2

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

<!-- página 2 -->
## Questão 2 · 3,0 pontos

<!-- questao: 4323204-2025-P3-Q1 -->

**Origem:** P3 2025 · questão 1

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

## Origem

Prova original: arquivo compartilhado por alunos no Polishare. Transcrição e resolução próprias. Feito por alunos. Não é gabarito oficial.
