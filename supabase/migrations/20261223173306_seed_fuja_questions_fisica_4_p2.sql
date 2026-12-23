-- Questões do Fuja, geradas por scripts/fujas/questoes.mjs. Não edite à mão: rode o script de novo.
-- Pastas: fisica-4/p2.

delete from public.fuja_taxonomies where subject_slug = 'fisica-4' and exam = 'p2';
insert into public.fuja_taxonomies (subject_slug, exam, draft, summary, mock_duration_min) values
  ('fisica-4', 'p2', true, 'Conteúdo da P2: relatividade (dinâmica), radiação de corpo negro, fótons, ondas de matéria e mecânica quântica introdutória.', 110);
insert into public.fuja_topics (subject_slug, exam, slug, name, group_name, position)
select 'fisica-4', 'p2', slug, name, group_name, position from (values
  ('dinamica-relativistica', 'Energia e momento relativísticos', 'Relatividade', 1),
  ('colisao', 'Colisões relativísticas', 'Relatividade', 2),
  ('doppler', 'Efeito Doppler relativístico', 'Relatividade', 3),
  ('corpo-negro', 'Radiação de corpo negro', 'Fótons', 4),
  ('fotoeletrico', 'Efeito fotoelétrico', 'Fótons', 5),
  ('compton', 'Efeito Compton', 'Fótons', 6),
  ('bohr', 'Modelo de Bohr e espectros', 'Átomos', 7),
  ('pauli', 'Princípio de exclusão de Pauli', 'Átomos', 8),
  ('de-broglie', 'Ondas de matéria (de Broglie)', 'Ondas de matéria', 9),
  ('dualidade', 'Dualidade onda-partícula', 'Ondas de matéria', 10),
  ('incerteza', 'Princípio da incerteza', 'Ondas de matéria', 11),
  ('schrodinger', 'Equação de Schrödinger e função de onda', 'Mecânica quântica', 12),
  ('poco-infinito', 'Poço de potencial infinito', 'Mecânica quântica', 13),
  ('barreiras', 'Degraus e barreiras de potencial', 'Mecânica quântica', 14),
  ('oscilador', 'Oscilador harmônico quântico', 'Mecânica quântica', 15)
) as t (slug, name, group_name, position);
insert into public.fuja_patterns (subject_slug, exam, code, name, recognize, method, position)
select 'fisica-4', 'p2', code, name, recognize, method, position from (values
  ('P-COLISAO', 'Colisão relativística inelástica', 'Duas partículas viram uma; pedem velocidade e massa da partícula final', 'Conserve energia total (γmc², incluindo repouso) e momento (γmv). V = pc²/E; M₀c² = √(E² − (pc)²). A massa de repouso final é maior que a soma.', 1),
  ('P-CORPO-NEGRO', 'Corpo negro: potência, pico e massa', 'Estrela, resistor ou corpo que irradia como corpo negro', 'P = σT⁴ · área que irradia; Wien λₘT = constante (veja o valor do formulário). Razões entre corpos: monte P_A/P_B e isole T_A/T_B. Massa perdida: Δm = PΔt/c².', 2),
  ('P-FOTOELETRICO', 'Efeito fotoelétrico', 'Luz em metal, função trabalho, potencial de freamento, corte', 'K_máx = hc/λ − φ = eV₀; corte: λc = hc/φ. Intensidade muda o número de elétrons, não a energia. Use hc = 1240 eV·nm.', 3),
  ('P-COMPTON', 'Espalhamento Compton', 'Fóton espalhado por elétron em repouso, ângulo dado ou pedido', 'Δλ = λ_C(1 − cos θ); K_elétron = hc/λ − hc/λ''; momento em componentes (x na incidência). Elétron rápido: use E² = (pc)² + (mc²)².', 4),
  ('P-ESPECTRO', 'Níveis de energia e transições', 'Átomo de Bohr (Z qualquer), oscilador ou poço: pedem λ ou f do fóton emitido, ionização, momento angular', 'Escreva Eₙ do sistema (−13,6Z²/n² eV; ℏω(n+½); Dn²); ΔE = hf = hc/λ. Bohr: força elétrica = centrípeta e L = nℏ.', 5),
  ('P-POCO', 'Poço infinito (Schrödinger 1D)', 'Partícula entre paredes infinitas; pedem Eₙ, fóton, probabilidade ou estacionariedade', 'ψ = A sen(nπx/L), Eₙ = h²n²/(8mL²). Probabilidade = razão de integrais de |ψ|². Superposição de energias diferentes não é estacionária.', 6),
  ('P-DEBROGLIE', 'Comprimento de onda de de Broglie', 'Partícula com energia cinética conhecida (ou região de potencial); pedem λ', 'p = √(2mK) (não relativístico) ou E² = (pc)² + (mc²)²; λ = h/p. Com massa em MeV/c², trabalhe com pc em eV e λ = hc/(pc).', 7),
  ('P-INCERTEZA', 'Estimativa por Heisenberg', 'Pedem incerteza mínima em velocidade, momento ou energia', 'ΔpΔx ≥ ℏ/2 ou ΔEΔt ≥ ℏ/2; substitua o Δ conhecido e isole o outro. Confira o valor de ℏ do formulário.', 8),
  ('P-FUNCAO', 'Forma da função de onda', 'Escolher a ψ correta para um potencial (degrau, barreira, parede)', 'E > U: oscila (λ maior onde K é menor); E < U: exponencial que decai; parede infinita: ψ = 0; ψ contínua e normalizável.', 9),
  ('P-CONCEITUAL', 'Conceitual de quântica', 'Afirmações sobre dupla fenda, relações p = ℏk e E = ℏω, normalização', 'Detecção é pontual, padrão é probabilidade; termos cruzados somem por ortogonalidade; confira unidades.', 10)
) as p (code, name, recognize, method, position);
insert into public.fuja_papers (id, subject_slug, exam, year, duration_min, complementary, statement_path, solution_path, position)
select id, 'fisica-4', 'p2', year::smallint, duration_min::smallint, complementary, statement_path, solution_path, position from (values
  ('4323204-2025-P2', 2025, null, false, 'fisica-4/p2/4323204-2025-P2_enunciado.pdf', 'fisica-4/p2/4323204-2025-P2_resolucao.pdf', 1),
  ('4323204-2024-P2', 2024, null, false, 'fisica-4/p2/4323204-2024-P2_enunciado.pdf', 'fisica-4/p2/4323204-2024-P2_resolucao.pdf', 2),
  ('4323204-2023-P2', 2023, null, false, 'fisica-4/p2/4323204-2023-P2_enunciado.pdf', 'fisica-4/p2/4323204-2023-P2_resolucao.pdf', 3),
  ('4323204-2022-P2', 2022, null, false, 'fisica-4/p2/4323204-2022-P2_enunciado.pdf', 'fisica-4/p2/4323204-2022-P2_resolucao.pdf', 4),
  ('4323204-2021-P2', 2021, null, false, 'fisica-4/p2/4323204-2021-P2_enunciado.pdf', 'fisica-4/p2/4323204-2021-P2_resolucao.pdf', 5)
) as p (id, year, duration_min, complementary, statement_path, solution_path, position);
insert into public.fuja_questions (id, paper_id, number, points, summary, topics, patterns, statement_page, solution_page, voided) values
  ('4323204-2025-P2-Q1', '4323204-2025-P2', 1, 3.5, 'Estrela a 1000 K: potência, λ de pico, λ visto por viajante a 0,6c; incerteza de velocidade com Δx = λ de de Broglie.', '{corpo-negro,doppler,de-broglie,incerteza}', '{P-CORPO-NEGRO,P-INCERTEZA}', 1, 1, false),
  ('4323204-2025-P2-Q2', '4323204-2025-P2', 2, 2.5, 'Fóton com λ₀ = h/(2mc) espalhado a 90°: λ'', energia cinética, módulo e ângulo do momento do elétron.', '{compton,dinamica-relativistica}', '{P-COMPTON}', 1, 2, false),
  ('4323204-2025-P2-Q3', '4323204-2025-P2', 3, 4, 'Número de fótons e velocidade máxima no fotoelétrico; átomo de um elétron com tabela de níveis: Z, λ da transição 2 → 1 e ionização de n = 2.', '{fotoeletrico,bohr}', '{P-FOTOELETRICO,P-ESPECTRO}', 2, 4, false),
  ('4323204-2024-P2-Q1', '4323204-2024-P2', 1, 3, 'Partícula com K = 2m₀c² colide com 2m₀ em repouso: equações de conservação, v, V e M₀ numéricos.', '{colisao,dinamica-relativistica}', '{P-COLISAO}', 1, 1, false),
  ('4323204-2024-P2-Q2', '4323204-2024-P2', 2, 3, 'Fóton espalhado para −y por elétron em repouso: λ'', energia cinética e componente py do elétron.', '{compton,dinamica-relativistica}', '{P-COMPTON}', 1, 2, false),
  ('4323204-2024-P2-Q3', '4323204-2024-P2', 3, 4, 'Luz de 310 nm com V₀ = 2 V: K, φ e corte; resistor cilíndrico que irradia pela lateral: temperatura.', '{fotoeletrico,corpo-negro}', '{P-FOTOELETRICO,P-CORPO-NEGRO}', 2, 3, false),
  ('4323204-2023-P2-Q1', '4323204-2023-P2', 1, 2.5, 'Partícula m₀ colide com 2m₀ em repouso e formam uma só: equações de conservação e v em função de K, com limite clássico.', '{colisao,dinamica-relativistica}', '{P-COLISAO}', 1, 1, false),
  ('4323204-2023-P2-Q2', '4323204-2023-P2', 2, 2.5, 'De Broglie dos fotoelétrons mais rápidos e condição de emissão; duas estrelas com potências e raios dados: razão dos λ de pico.', '{fotoeletrico,de-broglie,corpo-negro}', '{P-FOTOELETRICO,P-DEBROGLIE,P-CORPO-NEGRO}', 1, 2, false),
  ('4323204-2023-P2-Q3', '4323204-2023-P2', 3, 2.5, 'Picos de intensidade de raios X espalhados a θ = 0 e θ > 0: ângulo, energia do elétron e Δλ para prótons.', '{compton}', '{P-COMPTON}', 2, 3, false),
  ('4323204-2023-P2-Q4', '4323204-2023-P2', 4, 2.5, 'Modelo de Bohr: velocidade do elétron, frequência da transição 3 → 2 e variação do momento angular de 3 → 1.', '{bohr}', '{P-ESPECTRO}', 2, 4, false),
  ('4323204-2022-P2-Q1', '4323204-2022-P2', 1, 2.5, 'Luz de 200 nm em alumínio (φ = 4,2 eV): K_máx, potencial de frenagem, λ de corte e efeito da intensidade.', '{fotoeletrico}', '{P-FOTOELETRICO}', 1, 1, false),
  ('4323204-2022-P2-Q2', '4323204-2022-P2', 2, 2.5, 'Poço infinito: deduzir Eₙ, frequência da transição 3 → 1, probabilidade em [0, L/3] e se uma superposição é estacionária.', '{poco-infinito,schrodinger}', '{P-POCO}', 1, 2, false),
  ('4323204-2022-P2-Q3', '4323204-2022-P2', 3, 2.5, 'Elétron de 36 eV excita hidrogênio que emite fóton de 10,2 eV: λ de de Broglie, nível n e incerteza na energia.', '{de-broglie,bohr,incerteza}', '{P-DEBROGLIE,P-ESPECTRO,P-INCERTEZA}', 2, 3, false),
  ('4323204-2022-P2-Q4', '4323204-2022-P2', 4, 2.5, 'Estrela como corpo negro: potência, massa perdida em Δt e λ de pico a 3000 K.', '{corpo-negro,dinamica-relativistica}', '{P-CORPO-NEGRO}', 2, 4, false),
  ('4323204-2021-P2-Q1', '4323204-2021-P2', 1, 1, 'Dupla fenda com elétrons: quais afirmações sobre detecção e padrão de interferência são verdadeiras.', '{dualidade}', '{P-CONCEITUAL}', 1, 1, false),
  ('4323204-2021-P2-Q2', '4323204-2021-P2', 2, 1, 'Partícula com E = 3U₀ num poço finito: razão entre os comprimentos de onda de de Broglie fora e dentro.', '{de-broglie,barreiras}', '{P-DEBROGLIE}', 2, 2, false),
  ('4323204-2021-P2-Q3', '4323204-2021-P2', 3, 1, 'Onda plana A·exp i(kx − ωt): momento e energia da partícula livre.', '{schrodinger}', '{P-CONCEITUAL}', 2, 3, false),
  ('4323204-2021-P2-Q4', '4323204-2021-P2', 4, 1, 'Superposição de três estados ortonormais do poço infinito: constante de normalização.', '{schrodinger,poco-infinito}', '{P-CONCEITUAL}', 2, 3, false),
  ('4323204-2021-P2-Q5', '4323204-2021-P2', 5, 1, 'Parede infinita em x = 0 e degrau U₀ > E em x > a: escolher a função de onda correta.', '{barreiras,schrodinger}', '{P-FUNCAO}', 3, 4, false),
  ('4323204-2021-P2-Q6', '4323204-2021-P2', 6, 1, 'Barreira retangular com E < V₀: escolher entre cinco gráficos de ψ(x).', '{barreiras,schrodinger}', '{P-FUNCAO}', 3, 5, false),
  ('4323204-2021-P2-Q7', '4323204-2021-P2', 7, 1, 'Oscilador harmônico com fundamental de 5,60 eV: λ do fóton na transição 3 → 2.', '{oscilador,bohr}', '{P-ESPECTRO}', 4, 6, false),
  ('4323204-2021-P2-Q8', '4323204-2021-P2', 8, 1, 'Sete elétrons num poço infinito (Eₙ = Dn²): energias do fundamental e do primeiro excitado.', '{pauli,poco-infinito}', '{P-ESPECTRO}', 4, 6, false),
  ('4323204-2021-P2-Q9', '4323204-2021-P2', 9, 1, 'Compton com fóton de 3m₀c²: energia mínima do fóton espalhado.', '{compton}', '{P-COMPTON}', 4, 7, false),
  ('4323204-2021-P2-Q10', '4323204-2021-P2', 10, 1, 'Modelo planetário com órbita de 3 raios de Bohr: momento angular do elétron.', '{bohr}', '{P-ESPECTRO}', 4, 7, false);
