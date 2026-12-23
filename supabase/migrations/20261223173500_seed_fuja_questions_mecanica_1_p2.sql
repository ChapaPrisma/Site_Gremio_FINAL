-- Questões do Fuja, geradas por scripts/fujas/questoes.mjs. Não edite à mão: rode o script de novo.
-- Pastas: mecanica-1/p2.

delete from public.fuja_taxonomies where subject_slug = 'mecanica-1' and exam = 'p2';
insert into public.fuja_taxonomies (subject_slug, exam, draft, summary, mock_duration_min) values
  ('mecanica-1', 'p2', true, 'Em Mecânica I, o conteúdo da P2 muda de turma para turma (cada engenharia tem um ritmo): nas provas que temos, 2023 e 2024 foram só de cinemática, 2021 juntou cinemática e dinâmica, e 2025 juntou estática e cinemática. Por isso a matéria está organizada por blocos de conteúdo: confira no programa da sua turma quais blocos caem na sua prova.', 120);
insert into public.fuja_topics (subject_slug, exam, slug, name, group_name, position)
select 'mecanica-1', 'p2', slug, name, group_name, position from (values
  ('cinematica-ponto', 'Cinemática do ponto: Frenet e curvatura', 'Cinemática', 1),
  ('campo-velocidades', 'Corpo rígido: campos de velocidade e aceleração', 'Cinemática', 2),
  ('cir', 'Centro instantâneo de rotação (CIR)', 'Cinemática', 3),
  ('rolamento', 'Rolamento e contato sem escorregamento', 'Cinemática', 4),
  ('movimento-relativo', 'Movimento relativo: arrastamento e Coriolis', 'Cinemática', 5),
  ('rotacao-composta', 'Composição de rotações (ω e α absolutos)', 'Cinemática', 6),
  ('energia', 'Trabalho e teorema da energia cinética', 'Dinâmica', 7),
  ('inercia', 'Momentos e produtos de inércia', 'Dinâmica', 8),
  ('tqma', 'TR e TQMA (dinâmica do corpo rígido)', 'Dinâmica', 9),
  ('trelicas', 'Treliças: nós e seções', 'Estática', 10),
  ('equilibrio', 'Equilíbrio, vínculos e atrito', 'Estática', 11),
  ('hidrostatica', 'Esforço de fluido em superfície', 'Estática', 12)
) as t (slug, name, group_name, position);
insert into public.fuja_patterns (subject_slug, exam, code, name, recognize, method, position)
select 'mecanica-1', 'p2', code, name, recognize, method, position from (values
  ('P-FRENET', 'Triedro de Frenet', 'r(t) dado; pedem τ, n, b, raio de curvatura ou acelerações intrínsecas', 'Derive r duas vezes e avalie no instante. τ = v/|v|; b = (v ∧ a)/|v ∧ a|; n = b ∧ τ; ρ = |v|³/|v ∧ a|; a = (a·τ)τ + (v²/ρ)n.', 1),
  ('P-CIR', 'CIR pela geometria', 'Corpo em movimento plano com a direção da velocidade de dois pontos conhecida', 'Trace as perpendiculares às duas velocidades: o CIR está no cruzamento. Com velocidades paralelas, use a distribuição linear ao longo da reta (zero no CIR). Depois v = ω·distância ao CIR.', 2),
  ('P-CAMPO', 'Campo de velocidades e acelerações', 'Pedem v ou a de um ponto de um corpo com ω, α e um ponto conhecido', 'v_B = v_A + ω ∧ (B − A); a_B = a_A + α ∧ (B − A) + ω ∧ [ω ∧ (B − A)]. Movimento circular uniforme: só a parcela centrípeta.', 3),
  ('P-ROLAMENTO', 'Contato sem escorregamento', 'Discos, anéis ou barras que rolam um sobre o outro', 'No contato, os dois corpos têm a mesma velocidade. Isso dá a velocidade de um ponto de cada corpo; o resto sai do CIR ou do campo de velocidades.', 4),
  ('P-COMPOSICAO', 'Composição de movimentos', 'Referencial móvel indicado; pedem velocidades/acelerações relativa, de arrastamento, de Coriolis e absoluta', 'Relativo: congele o referencial móvel. Arrastamento: ponto ''colado'' no referencial móvel. a = a_rel + a_arr + 2 ω_arr ∧ v_rel.', 5),
  ('P-ROT-COMPOSTA', 'Composição de rotações', 'Corpo que gira em relação a um referencial que também gira', 'ω = ω_rel + ω_arr; α = α_rel + α_arr + ω_arr ∧ ω_rel. O último termo existe mesmo com as duas rotações constantes.', 6),
  ('P-ENERGIA', 'Teorema da energia cinética', 'Barra/sistema solto do repouso entre duas posições; pedem trabalhos, T ou ω', 'Liste quem trabalha (peso: mgΔh; mola: −kx²/2; vínculos lisos não trabalham). T = J_CIR ω²/2 com Steiner até o CIR. ΔT = soma dos trabalhos.', 7),
  ('P-INERCIA', 'Momentos e produtos de inércia', 'Pedem J ou produtos de inércia em relação a um polo que não é o baricentro', 'Steiner: J_O = J_G + m·d²; produto: J_Oxy = J_Gxy + m·x_G·y_G (cuide da convenção de sinal da tabela).', 8),
  ('P-TQMA', 'TR e TQMA', 'Corpo com eixo fixo ou polo fixo; pedem reações e aceleração angular', 'TR: m a_G = ΣF. TQMA no polo fixo: dH_O/dt = ΣM_O, com H_O vindo da matriz de inércia. No instante inicial (ω = 0), sobram só os termos em ω̇.', 9),
  ('P-TRELICA', 'Treliça', 'Estrutura de barras articuladas com cargas nos nós', 'Nó com até duas incógnitas: método dos nós. Barra no meio: corte por três barras e momento num ponto onde duas delas se cruzam. Sinal: tração puxa o nó.', 10),
  ('P-EQUILIBRIO', 'Equilíbrio com vínculos e atrito', 'DCL de um conjunto; pedem reações e atrito mínimo', 'Barra com duas articulações e sem carga é barra de duas forças. ΣF = 0 e ΣM = 0 num ponto que elimina incógnitas. Sem escorregar: |T| ≤ μN.', 11),
  ('P-FLUIDO', 'Força de fluido em parede', 'Placa vertical com fluido de um lado', 'Pressão cresce linearmente: R = γh²L/2, aplicada a h/3 do fundo.', 12)
) as p (code, name, recognize, method, position);
insert into public.fuja_papers (id, subject_slug, exam, year, duration_min, complementary, statement_path, solution_path, position)
select id, 'mecanica-1', 'p2', year::smallint, duration_min::smallint, complementary, statement_path, solution_path, position from (values
  ('PME3100-2025-P2', 2025, null, false, 'mecanica-1/p2/PME3100-2025-P2_enunciado.pdf', 'mecanica-1/p2/PME3100-2025-P2_resolucao.pdf', 1),
  ('PME3100-2024-P2', 2024, null, false, 'mecanica-1/p2/PME3100-2024-P2_enunciado.pdf', 'mecanica-1/p2/PME3100-2024-P2_resolucao.pdf', 2),
  ('PME3100-2023-P2', 2023, null, false, 'mecanica-1/p2/PME3100-2023-P2_enunciado.pdf', 'mecanica-1/p2/PME3100-2023-P2_resolucao.pdf', 3),
  ('PME3100-2021-P2', 2021, null, false, 'mecanica-1/p2/PME3100-2021-P2_enunciado.pdf', 'mecanica-1/p2/PME3100-2021-P2_resolucao.pdf', 4)
) as p (id, year, duration_min, complementary, statement_path, solution_path, position);
insert into public.fuja_questions (id, paper_id, number, points, summary, topics, patterns, statement_page, solution_page, voided) values
  ('PME3100-2025-P2-Q1', 'PME3100-2025-P2', 1, 3.5, 'Treliça, polia, placa com fluido e barra com atrito: reações, forças em barras e μ mínimo.', '{trelicas,equilibrio,hidrostatica}', '{P-TRELICA}', 1, 2, false),
  ('PME3100-2025-P2-Q2', 'PME3100-2025-P2', 2, 3, 'Suspensão de quatro barras: CIR do cubo da roda, ω, velocidade de D e aceleração de B.', '{cir,campo-velocidades}', '{P-CIR}', 2, 4, false),
  ('PME3100-2025-P2-Q3', 'PME3100-2025-P2', 3, 3.5, 'Barra articulada num garfo que gira e translada: composição de movimentos e rotações.', '{movimento-relativo,rotacao-composta}', '{P-COMPOSICAO}', 3, 5, false),
  ('PME3100-2024-P2-Q1', 'PME3100-2024-P2', 1, 3, 'Curva espacial com θ = πt: velocidade, aceleração, tangente, ρ e componentes intrínsecas.', '{cinematica-ponto}', '{P-FRENET}', 1, 1, false),
  ('PME3100-2024-P2-Q2', 'PME3100-2024-P2', 2, 3.5, 'Disco entre um disco central e um anel: CIR por distribuição de velocidades, rotações e acelerações.', '{cir,rolamento,campo-velocidades}', '{P-CIR}', 2, 2, false),
  ('PME3100-2024-P2-Q3', 'PME3100-2024-P2', 3, 3.5, 'Barra girando numa placa que gira: ω e α absolutos, velocidades e acelerações de O e P.', '{movimento-relativo,rotacao-composta}', '{P-COMPOSICAO}', 3, 4, false),
  ('PME3100-2023-P2-Q1', 'PME3100-2023-P2', 1, 3, 'Ponto numa elipse: velocidade, aceleração, triedro de Frenet e raio de curvatura.', '{cinematica-ponto}', '{P-FRENET}', 1, 1, false),
  ('PME3100-2023-P2-Q2', 'PME3100-2023-P2', 2, 3.5, 'Disco que rola numa barra vertical ligada a uma biela: CIR, rotação da biela e acelerações.', '{cir,rolamento,campo-velocidades}', '{P-CIR}', 2, 2, false),
  ('PME3100-2023-P2-Q3', 'PME3100-2023-P2', 3, 3.5, 'Barra que gira numa placa que também gira: velocidades e acelerações com Coriolis.', '{movimento-relativo}', '{P-COMPOSICAO}', 3, 4, false),
  ('PME3100-2021-P2-Q1', 'PME3100-2021-P2', 1, 3, 'Barra que gira e translada levando um disco que gira: composição de velocidades, acelerações e rotações.', '{movimento-relativo,rotacao-composta}', '{P-COMPOSICAO}', 1, 1, false),
  ('PME3100-2021-P2-Q2', 'PME3100-2021-P2', 2, 3, 'Barra com extremos em guias e mola: trabalhos, CIR, energia cinética e ω.', '{energia,cir}', '{P-ENERGIA}', 2, 3, false),
  ('PME3100-2021-P2-Q3', 'PME3100-2021-P2', 3, 4, 'Placa triangular com eixo fixo e força vertical: inércia, TR, TQMA e reações no instante inicial.', '{tqma,inercia}', '{P-TQMA}', 3, 4, false);
