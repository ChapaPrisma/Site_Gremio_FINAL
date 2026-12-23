-- Questões do Fuja, geradas por scripts/fujas/questoes.mjs. Não edite à mão: rode o script de novo.
-- Pastas: fisica-2/p3.

delete from public.fuja_taxonomies where subject_slug = 'fisica-2' and exam = 'p3';
insert into public.fuja_taxonomies (subject_slug, exam, draft, summary, mock_duration_min) values
  ('fisica-2', 'p3', true, 'A P3 de Física II cobre a parte de ondas que não caiu na P2, e isso varia por ano: em 2023 e 2025 a P3 pegou cordas e som; em 2024, só som. Os tópicos usam os mesmos nomes do Fuja das P2, com o som dividido em partes, porque é onde a P3 concentra as questões.', null);
insert into public.fuja_topics (subject_slug, exam, slug, name, group_name, position)
select 'fisica-2', 'p3', slug, name, group_name, position from (values
  ('ondas-progressivas', 'Ondas progressivas: v, λ, T e gráficos', 'Ondas em cordas', 1),
  ('equacao-onda', 'Equação de onda e forma f(x ∓ vt)', 'Ondas em cordas', 2),
  ('pulsos-reflexao', 'Pulsos, reflexão e junção de cordas', 'Ondas em cordas', 3),
  ('energia-onda', 'Energia, potência e intensidade em cordas', 'Ondas em cordas', 4),
  ('interferencia', 'Interferência de ondas de mesmo sentido', 'Superposição', 5),
  ('ondas-estacionarias', 'Ondas estacionárias: nós, ventres e fase', 'Superposição', 6),
  ('modos-corda', 'Modos normais de cordas e barras', 'Superposição', 7),
  ('batimentos', 'Batimentos e velocidade de grupo', 'Superposição', 8),
  ('tubos-sonoros', 'Tubos sonoros', 'Som', 9),
  ('som-velocidade', 'Velocidade do som e temperatura', 'Som', 10),
  ('pressao-sonora', 'Onda sonora de pressão', 'Som', 11),
  ('intensidade-db', 'Intensidade sonora e decibéis', 'Som', 12),
  ('doppler', 'Efeito Doppler', 'Som', 13),
  ('mach', 'Cone de Mach e onda de choque', 'Som', 14)
) as t (slug, name, group_name, position);
insert into public.fuja_patterns (subject_slug, exam, code, name, recognize, method, position)
select 'fisica-2', 'p3', code, name, recognize, method, position from (values
  ('P-ONDA-GRAF', 'Ler a onda no gráfico', 'Gráficos u × t e u × x de uma onda, ou y(0, t) de um ponto.', 'u × t dá T e a amplitude; u × x dá λ. k = 2π/λ, ω = 2π/T, v = ω/k. Para a fase, olhe o valor em t = 0 e se a curva sobe ou desce.', 1),
  ('P-RELACOES', 'Relações básicas da onda', 'Pedem v, λ, T, a tensão ou a velocidade de um ponto da corda.', 'v = λ/T = ω/k = √(F/μ). A velocidade máxima de um ponto é Aω (com A em metros), não v. μ = F/v² e massa = μL.', 2),
  ('P-PULSO', 'Pulso e reflexão', 'Pulso f(cx ± dt) dado; pedem velocidade, sentido ou a expressão durante a reflexão.', 'v = d/c; sinais iguais ⇒ vai para −x. Pico onde o argumento zera. Na ponta fixa o refletido tem sinal −, na solta sinal +, com x trocado por −x.', 3),
  ('P-ESTAC', 'Anatomia da onda estacionária', 'y = A cos(kx) cos(ωt + φ) ou 2A sin(kx) cos(ωt); ventre, nó, fase ou componentes progressivas.', 'Ventre–nó = λ/4, nó–nó = λ/2. φ: valor de y(0, 0) e sinal da velocidade. 2 sin(kx) cos(ωt) = sin(kx − ωt) + sin(kx + ωt), com v = ω/k.', 4),
  ('P-MODOS', 'Modos normais de cordas e barras', 'Corda presa, harmônico n, figura de modos ou frequências de padrões.', 'Fixa–fixa: L = nλ/2, fₙ = n·v/(2L). Fixa–livre: L = nλ/4 com n ímpar. Livre–livre: L = nλ/2. Conte nós e ventres na figura e use v igual em todos os modos.', 5),
  ('P-JUNCAO', 'Corda composta', 'Dois fios de densidades diferentes emendados (solda, nó, junção).', 'Mesma tensão, v = √(T/μ) diferente. Estacionária: f igual nos dois trechos, n₂/n₁ = (L₂/L₁)(v₁/v₂) e pegue o menor par inteiro. Reflexão: amplitude refletida (v₂ − v₁)/(v₁ + v₂), inverte se o segundo fio é mais denso.', 6),
  ('P-TUBO', 'Tubos sonoros', 'Tubo aberto ou fechado, harmônico ou ''modo possível'', furo no tubo.', 'Aberto–aberto: L = nλ/2. Fechado–aberto: L = nλ/4 com n = 1, 3, 5…; o k-ésimo modo possível é n = 2k − 1. Furo = nó de pressão = ventre de deslocamento, o primeiro a λ/4 da ponta fechada.', 7),
  ('P-BATIMENTO', 'Batimentos', 'Dois sons de frequências próximas, fórmula com produto de cossenos ou batimentos por segundo.', 'f_bat = |f₁ − f₂|. Em 2A cos(k̄x − ω̄t) cos(Δk/2·x − Δω/2·t): f_bat = Δω/2π e f₁,₂ = (ω̄ ∓ Δω/2)/2π. Mesmo harmônico com L diferente: f ∝ 1/L.', 8),
  ('P-VSOM', 'Velocidade do som', 'Atraso entre relâmpago e trovão, ou mudança de temperatura.', 'Δx = v·Δt (a luz é instantânea). v = √(γRT/M) ∝ √T, com T em kelvin: v₂ = v₁√(T₂/T₁).', 9),
  ('P-PRESSAO', 'Amplitude de pressão', 'Pedem a amplitude de pressão ou de deslocamento de uma onda sonora.', 'P = −B ∂u/∂x dá P_max = BkA = ρvωA (B = ρv²). Para achar A: A = P_max·λ/(2πB).', 10),
  ('P-DB', 'Escala decibel', 'Intensidades em potências de 10, níveis em dB ou fonte puntiforme a distâncias diferentes.', 'α = 10 log(I/I₀), I₀ = 10⁻¹² W/m². Diferença de níveis: 10 log(I₂/I₁). Fonte puntiforme: I ∝ 1/r², então Δα = −20 log(r₂/r₁).', 11),
  ('P-DOPPLER', 'Efeito Doppler', 'Fonte e/ou ouvinte em movimento; pedem frequência ouvida ou velocidade.', 'f = f₀(v ± v_obs)/(v ∓ v_fonte): o sinal de cima quando um vai na direção do outro (aproximar sobe). Fonte que passa por ouvinte parado: f/f'' = (v + u)/(v − u).', 12),
  ('P-ECO', 'Doppler com reflexão', 'Som que bate num alvo em movimento e volta (morcego, sonar, radar).', 'Duas etapas: (1) emissor = fonte, alvo = ouvinte; (2) alvo = fonte com a frequência recebida, emissor = ouvinte. Multiplique os dois fatores.', 13),
  ('P-MACH', 'Cone de Mach', 'Avião supersônico, número de Mach, tempo até ouvir o estrondo.', 'sin α = v_som/v_fonte = 1/M. Com altura H: Δt = H cos α / v_som, contado a partir da passagem sobre a cabeça.', 14)
) as p (code, name, recognize, method, position);
insert into public.fuja_papers (id, subject_slug, exam, year, duration_min, complementary, statement_path, solution_path, position)
select id, 'fisica-2', 'p3', year::smallint, duration_min::smallint, complementary, statement_path, solution_path, position from (values
  ('4323102-2025-P3', 2025, null, false, 'fisica-2/p3/4323102-2025-P3_enunciado.pdf', 'fisica-2/p3/4323102-2025-P3_resolucao.pdf', 1),
  ('4323102-2024-P3', 2024, null, false, 'fisica-2/p3/4323102-2024-P3_enunciado.pdf', 'fisica-2/p3/4323102-2024-P3_resolucao.pdf', 2),
  ('4323102-2023-P3', 2023, null, false, 'fisica-2/p3/4323102-2023-P3_enunciado.pdf', 'fisica-2/p3/4323102-2023-P3_resolucao.pdf', 3)
) as p (id, year, duration_min, complementary, statement_path, solution_path, position);
insert into public.fuja_questions (id, paper_id, number, points, summary, topics, patterns, statement_page, solution_page, voided) values
  ('4323102-2025-P3-Q1', '4323102-2025-P3', 1, 0.5, 'Gráfico y(0,t) de um ventre: amplitude A.', '{ondas-estacionarias}', '{P-ESTAC}', 1, 1, false),
  ('4323102-2025-P3-Q2', '4323102-2025-P3', 2, 0.5, 'Mesmo gráfico (um ciclo até t_max = 2 s): frequência angular.', '{ondas-estacionarias}', '{P-ESTAC,P-ONDA-GRAF}', 1, 2, false),
  ('4323102-2025-P3-Q3', '4323102-2025-P3', 3, 1.5, 'Ventre em x = 0 e primeiro nó em x₁ = 0,1 m: número de onda.', '{ondas-estacionarias}', '{P-ESTAC}', 2, 3, false),
  ('4323102-2025-P3-Q4', '4323102-2025-P3', 4, 0.5, 'Mesmo gráfico (começa em zero e desce): constante de fase φ.', '{ondas-estacionarias}', '{P-ESTAC}', 2, 3, false),
  ('4323102-2025-P3-Q5', '4323102-2025-P3', 5, 1.5, 'Raquete vibrando em três padrões (fA = 30 Hz): frequências dos padrões B e C.', '{modos-corda}', '{P-MODOS}', 2, 4, false),
  ('4323102-2025-P3-Q6', '4323102-2025-P3', 6, 1.5, 'y = 2 sin(πx/3) cos(50πt): componente progressiva que vai para +x.', '{ondas-estacionarias}', '{P-ESTAC}', 2, 5, false),
  ('4323102-2025-P3-Q7', '4323102-2025-P3', 7, 2, 'Ambulância passando por policial parado, razão 5/4: velocidade da ambulância.', '{doppler}', '{P-DOPPLER}', 3, 6, false),
  ('4323102-2025-P3-Q8', '4323102-2025-P3', 8, 2, 'Fio de alumínio soldado a fio de aço (μ₂ = 4μ₁): λ no aço na menor frequência com nó na solda.', '{modos-corda,pulsos-reflexao}', '{P-JUNCAO}', 3, 7, false),
  ('4323102-2024-P3-Q1', '4323102-2024-P3', 1, 5, 'Relâmpago e trovão 2,5 s depois, v = 330 m/s: distância do raio.', '{som-velocidade}', '{P-VSOM}', 1, 1, false),
  ('4323102-2024-P3-Q2', '4323102-2024-P3', 2, 5, 'Mesmo atraso a 11 °C em vez de 22 °C: o raio caiu mais perto ou mais longe?', '{som-velocidade}', '{P-VSOM}', 1, 2, false),
  ('4323102-2024-P3-Q3', '4323102-2024-P3', 3, 10, 'Onda u = A cos(kx − ωt): amplitude de pressão a partir de P = −B ∂u/∂x.', '{pressao-sonora}', '{P-PRESSAO}', 1, 2, false),
  ('4323102-2024-P3-Q4', '4323102-2024-P3', 4, 10, 'B = (3/π)·10⁵ Pa, λ = 6 cm, P_max = 2·10⁻² Pa: amplitude de deslocamento.', '{pressao-sonora}', '{P-PRESSAO}', 1, 3, false),
  ('4323102-2024-P3-Q5', '4323102-2024-P3', 5, 10, 'Fonte puntiforme: quarto de 50 m para 150 m, variação do nível em dB.', '{intensidade-db}', '{P-DB}', 2, 3, false),
  ('4323102-2024-P3-Q6', '4323102-2024-P3', 6, 5, 'Tubo aberto–aberto no fundamental a 170 Hz: comprimento.', '{tubos-sonoros}', '{P-TUBO}', 2, 4, false),
  ('4323102-2024-P3-Q7', '4323102-2024-P3', 7, 10, 'Tubo fechado–aberto no terceiro modo possível (n = 5): comprimento.', '{tubos-sonoros}', '{P-TUBO}', 2, 5, false),
  ('4323102-2024-P3-Q8', '4323102-2024-P3', 8, 5, 'Furo do tubo B num nó de pressão: menor distância à ponta fechada.', '{tubos-sonoros}', '{P-TUBO}', 2, 5, false),
  ('4323102-2024-P3-Q9', '4323102-2024-P3', 9, 5, 'Superposição 5·10⁻⁹ cos(4πx − 1360πt) cos(πx/170 − 2πt): batimentos por segundo.', '{batimentos}', '{P-BATIMENTO}', 2, 6, false),
  ('4323102-2024-P3-Q10', '4323102-2024-P3', 10, 10, 'Mesma superposição: frequência da fonte mais grave.', '{batimentos}', '{P-BATIMENTO}', 2, 7, false),
  ('4323102-2024-P3-Q11', '4323102-2024-P3', 11, 15, 'Sonar entre dois submarinos que se aproximam: velocidade do submarino B.', '{doppler}', '{P-DOPPLER}', 3, 7, false),
  ('4323102-2024-P3-Q12', '4323102-2024-P3', 12, 10, 'Avião a Mach 5/3 a 6600 m: tempo até ouvir o estrondo.', '{mach}', '{P-MACH}', 3, 8, false),
  ('4323102-2023-P3-Q1', '4323102-2023-P3', 1, 0.5, 'Gráficos u(0,t) e u(x,0) de uma onda harmônica: número de onda.', '{ondas-progressivas}', '{P-ONDA-GRAF}', 1, 1, false),
  ('4323102-2023-P3-Q2', '4323102-2023-P3', 2, 0.5, 'Mesmos gráficos: frequência angular.', '{ondas-progressivas}', '{P-ONDA-GRAF}', 1, 2, false),
  ('4323102-2023-P3-Q3', '4323102-2023-P3', 3, 0.5, 'Mesmos gráficos: velocidade máxima de um ponto da corda (Aω).', '{ondas-progressivas}', '{P-RELACOES}', 2, 2, false),
  ('4323102-2023-P3-Q4', '4323102-2023-P3', 4, 0.5, 'Mesmos gráficos: velocidade de propagação v = ω/k.', '{ondas-progressivas}', '{P-RELACOES}', 2, 3, false),
  ('4323102-2023-P3-Q5', '4323102-2023-P3', 5, 0.5, 'Pulso 0,003/(2 + (5x + 15t)²): velocidade de propagação.', '{pulsos-reflexao}', '{P-PULSO}', 2, 4, false),
  ('4323102-2023-P3-Q6', '4323102-2023-P3', 6, 0.5, 'Mesmo pulso chegando à ponta solta: expressão durante a reflexão.', '{pulsos-reflexao}', '{P-PULSO}', 2, 5, false),
  ('4323102-2023-P3-Q7', '4323102-2023-P3', 7, 1, 'Estacionária no 3º harmônico, k = 2π/3: comprimento da corda.', '{modos-corda,ondas-estacionarias}', '{P-MODOS}', 3, 5, false),
  ('4323102-2023-P3-Q8', '4323102-2023-P3', 8, 1, 'Mesma corda (F = 40 N): massa a partir de v = ω/k e μ = F/v².', '{modos-corda}', '{P-MODOS,P-RELACOES}', 3, 6, false),
  ('4323102-2023-P3-Q9', '4323102-2023-P3', 9, 1.5, 'Tubo fechado–aberto no 5º harmônico: posição mínima do furo.', '{tubos-sonoros}', '{P-TUBO}', 3, 7, false),
  ('4323102-2023-P3-Q10', '4323102-2023-P3', 10, 1.5, 'Segundo tubo L'' = L/(1 − γ): γ para 3 batimentos em 8 s.', '{batimentos,tubos-sonoros}', '{P-BATIMENTO,P-TUBO}', 3, 8, false),
  ('4323102-2023-P3-Q11', '4323102-2023-P3', 11, 1, 'Morcego (50 m/s) persegue barata (20 m/s): fatores Doppler da ida e da volta do eco.', '{doppler}', '{P-ECO}', 4, 8, false),
  ('4323102-2023-P3-Q12', '4323102-2023-P3', 12, 1, 'Intensidades 10^−2,5 e 10^−9,6 W/m²: variação do nível em dB.', '{intensidade-db}', '{P-DB}', 4, 9, false);
