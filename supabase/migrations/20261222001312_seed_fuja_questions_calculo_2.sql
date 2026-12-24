-- Questões do Fuja, geradas por scripts/fujas/questoes.mjs. Não edite à mão: rode o script de novo.
-- Pastas: calculo-2/p2, calculo-2/p3.

delete from public.fuja_taxonomies where subject_slug = 'calculo-2' and exam = 'p2';
insert into public.fuja_taxonomies (subject_slug, exam, draft, summary) values
  ('calculo-2', 'p2', true, 'Na Poli, a divisão do conteúdo entre as provas muda de engenharia para engenharia (o ritmo do pilar é diferente). Por isso esta matéria está organizada por blocos de conteúdo: confira no programa da sua turma quais blocos caem na sua prova.');
insert into public.fuja_topics (subject_slug, exam, slug, name, group_name, position)
select 'calculo-2', 'p2', slug, name, group_name, position from (values
  ('derivadas-parciais', 'Derivadas parciais pela definição', 'Diferenciabilidade', 1),
  ('diferenciabilidade', 'Diferenciabilidade e classe C¹', 'Diferenciabilidade', 2),
  ('direcional', 'Derivada direcional e gradiente', 'Cadeia, gradiente e plano tangente', 3),
  ('plano-tangente', 'Plano tangente', 'Cadeia, gradiente e plano tangente', 4),
  ('regra-cadeia', 'Regra da cadeia', 'Cadeia, gradiente e plano tangente', 5),
  ('segunda-ordem', 'Derivadas de 2ª ordem, Schwarz e EDPs', 'Cadeia, gradiente e plano tangente', 6),
  ('curvas-nivel', 'Curvas e superfícies de nível', 'Cadeia, gradiente e plano tangente', 7),
  ('extremos', 'Pontos críticos e Hessiana', 'Máximos e mínimos', 8),
  ('lagrange', 'Multiplicadores de Lagrange', 'Máximos e mínimos', 9)
) as t (slug, name, group_name, position);
insert into public.fuja_patterns (subject_slug, exam, code, name, recognize, method, position)
select 'calculo-2', 'p2', code, name, recognize, method, position from (values
  ('P-DEF', 'Derivada pela definição', 'Função definida por partes com um ponto especial; pedem parciais ou direcional nele', 'Fórmula não vale no ponto: lim_{t→0} [f(P + t u) − f(P)]/t. Teste também a direção dada, não só e₁ e e₂.', 1),
  ('P-DIFER', 'Diferenciável ou não?', 'Pedem diferenciabilidade, classe C¹ ou C² em um ponto', 'Não é: ache uma direcional ≠ ⟨∇f, u⟩ ou descontinuidade. É: estime |resto|/‖(h,k)‖ → 0 (ex.: |f| ≤ r² ⇒ diferenciável). C¹ basta, mas não é necessário.', 2),
  ('P-CURVA-GRAF', 'Curva contida no gráfico', 'f(x(t), y(t)) = z(t) para todo t, ou curva espacial no gráfico de f', 'Derive a identidade (regra da cadeia), avalie no t do ponto: cada curva dá uma equação linear em f_x, f_y.', 3),
  ('P-NIVEL', 'Curva de nível', 'Curva contida numa curva de nível; pedem direção do gradiente ou qual curva serve', '⟨∇f(γ(t₀)), γ''(t₀)⟩ = 0: o gradiente é normal à curva de nível.', 4),
  ('P-PLANO', 'Plano tangente', 'Plano tangente dado (ler valor e gradiente) ou pedido', 'Isole z: z = f(P) + f_x(x − x₀) + f_y(y − y₀). O ponto de tangência está no plano.', 5),
  ('P-CADEIA1', 'Taxa ao longo de uma trajetória', 'Grandeza E(x,y) e partícula em γ(t); pedem dE/dt', 'd/dt E(γ(t)) = ⟨∇E(γ(t)), γ''(t)⟩, sem normalizar γ''.', 6),
  ('P-CADEIA2', 'Cadeia de segunda ordem', 'g(u,v) = f(φ(u,v), ψ(u,v)); pedem g_uu, g_vv ou g_uv', 'Derive uma vez; lembre que f_x, f_y também dependem de (u,v) e derive de novo (produto + cadeia). Substitua o ponto cedo para zerar termos.', 7),
  ('P-DIRMAX', 'Direção de maior crescimento', 'Pedem direção ou valor máximo da derivada direcional', 'Direção: ∇f/‖∇f‖. Valor máximo: ‖∇f‖. Com o máximo dado, reconstrua ∇f.', 8),
  ('P-INTERSEC', 'Tangente a uma interseção', 'Curva na interseção de duas superfícies', 'Tangente ∥ ∇g × ∇h no ponto.', 9),
  ('P-SUPERF', 'Reconhecer superfície', 'Figura de quádrica e lista de equações', 'Uma folha: x²+y² = z²+1; duas folhas: x²+y²+1 = z²; cone: x²+y² = z²; paraboloide: z = x²+y²; sela: z = x²−y². Substitua a curva.', 10),
  ('P-EDP', 'Verificar EDP', 'f dada e equações com derivadas parciais', 'Calcule as derivadas, fatore o comum e exija identidade em todo ponto (cada coeficiente zera).', 11),
  ('P-AFIRMACOES', 'Verdadeiro ou falso teórico', 'Afirmações sobre Schwarz, direcionais, C¹, diferenciabilidade', 'Cadeia de implicações: C¹ ⇒ diferenciável ⇒ contínua e direcionais lineares em u. Contraexemplos padrão: |x|, xy²/(x⁴+y²).', 12),
  ('P-CRITICOS', 'Pontos críticos', 'Pedem pontos críticos e classificação', 'Fatore ∇f = 0 e trate os casos (não divida por variável). Hessiana: det < 0 sela; det > 0 e f_xx > 0 mínimo; f_xx < 0 máximo.', 13),
  ('P-LAGRANGE', 'Extremos com vínculo', 'Máximo/mínimo numa curva ou superfície dada por equações', 'Compacto ⇒ existe (Weierstrass). Um vínculo: ∇f = λ∇g. Dois: {∇f, ∇g, ∇h} LD (determinante 3×3 nulo). Compare os valores nos candidatos.', 14)
) as p (code, name, recognize, method, position);
insert into public.fuja_papers (id, subject_slug, exam, year, duration_min, complementary, statement_path, solution_path, position)
select id, 'calculo-2', 'p2', year::smallint, duration_min::smallint, complementary, statement_path, solution_path, position from (values
  ('MAT2454-2025-P2', 2025, null, false, 'calculo-2/p2/MAT2454-2025-P2_enunciado.pdf', 'calculo-2/p2/MAT2454-2025-P2_resolucao.pdf', 1),
  ('MAT2454-2024-P2', 2024, null, false, 'calculo-2/p2/MAT2454-2024-P2_enunciado.pdf', 'calculo-2/p2/MAT2454-2024-P2_resolucao.pdf', 2),
  ('MAT2454-2023-P2', 2023, null, false, 'calculo-2/p2/MAT2454-2023-P2_enunciado.pdf', 'calculo-2/p2/MAT2454-2023-P2_resolucao.pdf', 3),
  ('MAT2454-2022-P2', 2022, null, false, 'calculo-2/p2/MAT2454-2022-P2_enunciado.pdf', 'calculo-2/p2/MAT2454-2022-P2_resolucao.pdf', 4),
  ('MAT2454-2019-P2', 2019, null, false, 'calculo-2/p2/MAT2454-2019-P2_enunciado.pdf', 'calculo-2/p2/MAT2454-2019-P2_resolucao.pdf', 5)
) as p (id, year, duration_min, complementary, statement_path, solution_path, position);
insert into public.fuja_questions (id, paper_id, number, points, summary, topics, patterns, statement_page, solution_page, voided) values
  ('MAT2454-2025-P2-Q1', 'MAT2454-2025-P2', 1, 1, 'Direcional máxima dada: plano tangente.', '{direcional,plano-tangente}', '{P-DIRMAX}', 1, 1, false),
  ('MAT2454-2025-P2-Q2', 'MAT2454-2025-P2', 2, 1, 'f = |y|·∛(x+1): parciais e diferenciabilidade na origem.', '{derivadas-parciais,diferenciabilidade}', '{P-DEF}', 1, 2, false),
  ('MAT2454-2025-P2-Q3', 'MAT2454-2025-P2', 3, 1, 'Curva de nível + curva no gráfico: plano tangente em (2,1).', '{curvas-nivel,regra-cadeia,plano-tangente}', '{P-CURVA-GRAF}', 2, 2, false),
  ('MAT2454-2025-P2-Q4', 'MAT2454-2025-P2', 4, 1, 'x²y²/(x²+y⁴): fórmula de f_x, classe C¹ e diferenciabilidade.', '{derivadas-parciais,diferenciabilidade}', '{P-DIFER}', 2, 3, false),
  ('MAT2454-2025-P2-Q5', 'MAT2454-2025-P2', 5, 1, 'Curva de nível: direção do gradiente em (1,2).', '{curvas-nivel}', '{P-NIVEL}', 2, 4, false),
  ('MAT2454-2025-P2-Q6', 'MAT2454-2025-P2', 6, 1, 'Plano tangente dado: derivada direcional.', '{plano-tangente,direcional}', '{P-PLANO}', 2, 4, false),
  ('MAT2454-2025-P2-Q7', 'MAT2454-2025-P2', 7, 1, 'ln(x²+y²): quais EDPs ela satisfaz.', '{segunda-ordem}', '{P-EDP}', 3, 5, false),
  ('MAT2454-2025-P2-Q8', 'MAT2454-2025-P2', 8, 1, 'V/F sobre derivadas direcionais e diferenciabilidade.', '{diferenciabilidade,direcional}', '{P-AFIRMACOES}', 3, 6, false),
  ('MAT2454-2025-P2-Q9', 'MAT2454-2025-P2', 9, 1, 'g(u,v) = f(eᵘ cos v, e⁻ᵘ sen v): derivada mista em (0,0).', '{segunda-ordem,regra-cadeia}', '{P-CADEIA2}', 3, 6, false),
  ('MAT2454-2025-P2-Q10', 'MAT2454-2025-P2', 10, 1, 'x e^(x+ay) solução de uma EDP de 2ª ordem: valor de a.', '{segunda-ordem}', '{P-EDP}', 3, 7, false),
  ('MAT2454-2024-P2-Q1', 'MAT2454-2024-P2', 1, 0.833, 'Curva no gráfico de f passa por (0,1): soma das derivadas parciais.', '{regra-cadeia,plano-tangente}', '{P-CURVA-GRAF}', 1, 1, false),
  ('MAT2454-2024-P2-Q2', 'MAT2454-2024-P2', 2, 0.833, 'g(u,v) = f(u+v², u+3v): segunda derivada em v.', '{segunda-ordem,regra-cadeia}', '{P-CADEIA2}', 1, 2, false),
  ('MAT2454-2024-P2-Q3', 'MAT2454-2024-P2', 3, 0.833, 'V/F: Schwarz como teste, direcionais e parciais, C¹ ⇒ contínua.', '{segunda-ordem,diferenciabilidade,derivadas-parciais}', '{P-AFIRMACOES}', 1, 2, false),
  ('MAT2454-2024-P2-Q4', 'MAT2454-2024-P2', 4, 0.833, 'Vetor tangente à interseção de cilindro e plano.', '{curvas-nivel}', '{P-INTERSEC}', 2, 3, false),
  ('MAT2454-2024-P2-Q5', 'MAT2454-2024-P2', 5, 0.833, 'Máximo da derivada direcional com ∇f = (1, 3).', '{direcional}', '{P-DIRMAX}', 2, 4, false),
  ('MAT2454-2024-P2-Q6', 'MAT2454-2024-P2', 6, 0.833, 'f = ∛(x⁴+y⁴): derivada parcial, classe C¹ e diferenciabilidade.', '{diferenciabilidade,derivadas-parciais}', '{P-DIFER}', 2, 4, false),
  ('MAT2454-2024-P2-Q7', 'MAT2454-2024-P2', 7, 0.833, 'Homogênea de grau 1: parciais, direcional e diferenciabilidade em (0,0).', '{derivadas-parciais,diferenciabilidade,direcional}', '{P-DEF}', 3, 5, false),
  ('MAT2454-2024-P2-Q8', 'MAT2454-2024-P2', 8, 0.833, 'Identificar a superfície da figura (hiperboloide de uma folha) e a curva contida nela.', '{curvas-nivel}', '{P-SUPERF}', 3, 6, false),
  ('MAT2454-2024-P2-Q9', 'MAT2454-2024-P2', 9, 0.833, 'Curva de nível dada: direção do gradiente em (1,2).', '{curvas-nivel}', '{P-NIVEL}', 4, 7, false),
  ('MAT2454-2024-P2-Q10', 'MAT2454-2024-P2', 10, 0.833, 'Plano tangente dado: derivada direcional.', '{plano-tangente,direcional}', '{P-PLANO}', 4, 7, false),
  ('MAT2454-2024-P2-Q11', 'MAT2454-2024-P2', 11, 0.833, 'Plano por dois pontos e tangente ao gráfico de xy³.', '{plano-tangente}', '{P-PLANO}', 4, 8, false),
  ('MAT2454-2024-P2-Q12', 'MAT2454-2024-P2', 12, 0.833, 'Valor de f a partir do plano tangente.', '{plano-tangente}', '{P-PLANO}', 4, 8, false),
  ('MAT2454-2023-P2-Q1', 'MAT2454-2023-P2', 1, 2.5, 'G = r² sen(2xy/r²) em torno de (1,0): parciais e diferenciabilidade pela definição.', '{derivadas-parciais,diferenciabilidade}', '{P-DIFER}', 1, 1, false),
  ('MAT2454-2023-P2-Q2', 'MAT2454-2023-P2', 2, 2.5, 'Plano tangente de G dado; derivada parcial de F = uv²G(2u−v, −3u−v).', '{plano-tangente,regra-cadeia}', '{P-PLANO}', 1, 2, false),
  ('MAT2454-2023-P2-Q3', 'MAT2454-2023-P2', 3, 2.5, 'Curva de nível e identidade composta: reta tangente e gradiente.', '{curvas-nivel,regra-cadeia}', '{P-NIVEL}', 1, 2, false),
  ('MAT2454-2023-P2-Q4', 'MAT2454-2023-P2', 4, 2.5, 'Gradiente com parâmetros a e b, determinados por duas derivadas direcionais; máximo da direcional.', '{direcional}', '{P-DIRMAX}', 2, 3, false),
  ('MAT2454-2022-P2-Q1', 'MAT2454-2022-P2', 1, 2.5, 'Plano tangente dado: valor de f, reta tangente de f∘γ e plano tangente de h(u,v) = u f(uv, u²+v²).', '{plano-tangente,regra-cadeia}', '{P-PLANO}', 1, 1, false),
  ('MAT2454-2022-P2-Q2', 'MAT2454-2022-P2', 2, 2.5, 'Tangente à interseção de duas superfícies e derivada direcional de (x+y)z.', '{curvas-nivel,direcional}', '{P-INTERSEC}', 1, 2, false),
  ('MAT2454-2022-P2-Q3', 'MAT2454-2022-P2', 3, 2.5, 'Pontos críticos e classificação de x²y + xy² − xy.', '{extremos}', '{P-CRITICOS}', 1, 2, false),
  ('MAT2454-2022-P2-Q4', 'MAT2454-2022-P2', 4, 2.5, 'Máximo e mínimo de (x+y)z na interseção de hiperboloide e esfera (Lagrange com dois vínculos).', '{lagrange}', '{P-LAGRANGE}', 1, 3, false),
  ('MAT2454-2019-P2-Q1', 'MAT2454-2019-P2', 1, 1, 'f = xy²/(x⁴+y²): derivadas parciais e direcional em (0,0) pela definição.', '{derivadas-parciais,direcional}', '{P-DEF}', 1, 1, false),
  ('MAT2454-2019-P2-Q2', 'MAT2454-2019-P2', 2, 1, 'Mesma f: continuidade, diferenciabilidade e classe.', '{diferenciabilidade}', '{P-DIFER}', 1, 2, false),
  ('MAT2454-2019-P2-Q3', 'MAT2454-2019-P2', 3, 1, 'f(t², 2t³) dada: plano tangente em (1, 2).', '{regra-cadeia,plano-tangente}', '{P-CURVA-GRAF}', 2, 3, false),
  ('MAT2454-2019-P2-Q4', 'MAT2454-2019-P2', 4, 1, '∇f(1,1) dado: qual curva está na curva de nível por (1,1).', '{curvas-nivel,direcional}', '{P-NIVEL}', 2, 3, false),
  ('MAT2454-2019-P2-Q5', 'MAT2454-2019-P2', 5, 1, 'Trajetória exponencial com tangente na direção do gradiente: onde cruza Oy.', '{direcional,curvas-nivel}', '{P-DIRMAX}', 2, 4, false),
  ('MAT2454-2019-P2-Q6', 'MAT2454-2019-P2', 6, 1, 'g(u,v) = u f(u²+v², uv): derivada mista de segunda ordem.', '{segunda-ordem,regra-cadeia}', '{P-CADEIA2}', 2, 5, false),
  ('MAT2454-2019-P2-Q7', 'MAT2454-2019-P2', 7, 1, 'T = 1/(x²+y²): direção de maior crescimento em (1,2).', '{direcional}', '{P-DIRMAX}', 3, 5, false),
  ('MAT2454-2019-P2-Q8', 'MAT2454-2019-P2', 8, 1, 'Duas curvas no gráfico de f: gradiente em (1,1).', '{regra-cadeia,plano-tangente}', '{P-CURVA-GRAF}', 3, 6, false),
  ('MAT2454-2019-P2-Q9', 'MAT2454-2019-P2', 9, 1, 'Taxa de variação de E ao longo de uma trajetória.', '{regra-cadeia}', '{P-CADEIA1}', 3, 7, false),
  ('MAT2454-2019-P2-Q10', 'MAT2454-2019-P2', 10, 1, 'Única afirmação falsa sobre derivadas mistas, Schwarz e diferenciabilidade.', '{diferenciabilidade,segunda-ordem,derivadas-parciais}', '{P-AFIRMACOES}', 3, 7, false);

delete from public.fuja_taxonomies where subject_slug = 'calculo-2' and exam = 'p3';
insert into public.fuja_taxonomies (subject_slug, exam, draft, summary) values
  ('calculo-2', 'p3', true, 'A P3 cobre o fim do programa: máximos e mínimos livres, extremos em compactos e multiplicadores de Lagrange, com uma revisão de gradiente como vetor normal (plano e reta tangentes) que volta em toda prova. Como na P2, a divisão do conteúdo entre as provas pode variar por turma: confira o programa da sua.');
insert into public.fuja_topics (subject_slug, exam, slug, name, group_name, position)
select 'calculo-2', 'p3', slug, name, group_name, position from (values
  ('plano-tangente', 'Plano tangente a superfície de nível', 'Gradiente e geometria', 1),
  ('reta-intersecao', 'Reta tangente à interseção de superfícies', 'Gradiente e geometria', 2),
  ('tvm-gradiente', 'Valor médio e gradiente nulo', 'Gradiente e geometria', 3),
  ('extremos', 'Pontos críticos e Hessiana', 'Máximos e mínimos', 4),
  ('extremos-parametro', 'Pontos críticos com parâmetro', 'Máximos e mínimos', 5),
  ('hessiana-degenerada', 'Hessiana nula: análise por caminhos', 'Máximos e mínimos', 6),
  ('teoria-extremos', 'Teoria de extremos (V ou F)', 'Máximos e mínimos', 7),
  ('taylor', 'Fórmula de Taylor e resto', 'Máximos e mínimos', 8),
  ('extremos-compacto', 'Máximo e mínimo em região compacta', 'Extremos com vínculo', 9),
  ('lagrange', 'Multiplicadores de Lagrange (um vínculo)', 'Extremos com vínculo', 10),
  ('lagrange-2', 'Lagrange com dois vínculos', 'Extremos com vínculo', 11),
  ('distancia', 'Distância mínima ou máxima à origem', 'Extremos com vínculo', 12),
  ('otimizacao-aplicada', 'Otimização com enunciado em palavras', 'Extremos com vínculo', 13)
) as t (slug, name, group_name, position);
insert into public.fuja_patterns (subject_slug, exam, code, name, recognize, method, position)
select 'calculo-2', 'p3', code, name, recognize, method, position from (values
  ('P-PLANO', 'Plano tangente a superfície de nível', 'Superfície dada por F(x, y, z) = c e um ponto; pedem o plano tangente, ou em que ponto um plano dado tangencia a superfície.', 'Normal = ∇F(P). Plano: ∇F(P)·(X − P) = 0. Tangência com plano dado: ∇F = λ·(normal do plano) e o ponto nas duas superfícies.', 1),
  ('P-INTERSEC', 'Tangente a uma interseção', 'Curva na interseção de duas superfícies (ou de uma superfície com o gráfico de f); pedem a reta tangente ou um vetor paralelo a γ''.', 'v = ∇g(P) × ∇h(P). Para o gráfico de f, a normal é (fx, fy, −1). Confira v·∇g = v·∇h = 0.', 2),
  ('P-TVM', 'Valor médio e gradiente nulo', 'Afirmações com g(t) = f(Q + t(P − Q)), ou ∇f = 0 ⇒ f constante, ou ∇f = ∇g ⇒ f − g constante.', 'Regra da cadeia em g e TFC (ou TVM) de uma variável no segmento. ∇f = 0 só dá constante se o segmento couber no domínio (convexo; em geral, conexo).', 3),
  ('P-CRITICOS', 'Pontos críticos e Hessiana', 'Pedem pontos críticos e sua natureza, ou quantos máximos, mínimos e selas f tem.', 'Fatore ∇f = 0 e trate caso a caso (não divida por variável). Hessiana: det < 0 sela; det > 0 e fxx > 0 mínimo; det > 0 e fxx < 0 máximo; det = 0 não decide.', 4),
  ('P-PARAM', 'Pontos críticos com parâmetro', 'f com constante a, b ou k e afirmações do tipo "se a > 0, então…".', 'Resolva ∇f = 0 com o parâmetro literal. Separe a > 0, a = 0, a < 0 (o número de raízes muda). Classifique cada caso; a = 0 costuma ser degenerado.', 5),
  ('P-DEGEN', 'Hessiana inconclusiva', 'Ponto crítico com det H = 0, ou pergunta sobre (0, 0) de um polinômio de grau alto.', 'Olhe f(t, 0), f(0, t), f(t, t) ou o sinal de f perto do ponto. Sinais opostos ⇒ sela; f ≥ f(P) perto ⇒ mínimo; f ≤ f(P) perto ⇒ máximo.', 6),
  ('P-AFIRMACOES', 'Verdadeiro ou falso teórico', 'Afirmações I, II, III sobre Hessiana, Schwarz, Weierstrass ou Lagrange.', 'Teste cada uma com um teorema ou um contraexemplo padrão: x² + y² (mínimo), x² − y² (sela), x⁴ + y⁴ e −x⁴ − y⁴ (det H = 0 com extremo), x² + y³ (det H = 0 sem extremo).', 7),
  ('P-COMPACTO', 'Extremos em região compacta', 'Pedem máximo e mínimo (ou M + m) num disco, meio disco, quarto de disco, retângulo ou bola.', 'Weierstrass garante que existem. Candidatos: críticos no interior + fronteira (Lagrange ou parametrização, mais as quinas). Compare todos os valores.', 8),
  ('P-LAGRANGE', 'Extremos com um vínculo', 'Máximo ou mínimo de f sobre uma curva ou superfície g = c (elipse, esfera, elipsoide).', 'Confira ∇g ≠ 0 no vínculo. Resolva ∇f = λ∇g e g = c (multiplique e subtraia para eliminar λ, sem perder casos). Compare f nos candidatos.', 9),
  ('P-LAGRANGE2', 'Extremos com dois vínculos', 'f sobre a interseção de duas superfícies (plano ∩ esfera, cilindro ∩ plano, cone ∩ superfície).', '∇f = λ∇g + μ∇h, ou det[∇f; ∇g; ∇h] = 0, junto com os dois vínculos. Se um vínculo é um plano, isole uma variável e caia em um vínculo só.', 10),
  ('P-DIST', 'Distância à origem', 'Ponto mais próximo ou mais distante da origem num conjunto.', 'Minimize d² = x² + y² + z² (sem raiz). Use o vínculo para simplificar d² antes de Lagrange. Se o conjunto não é limitado, justifique o mínimo por desigualdade.', 11),
  ('P-MODELAR', 'Otimização com enunciado em palavras', 'Produto de números com soma fixa, volume de caixa ou de tetraedro.', 'Escreva f e o vínculo, ache o domínio (variáveis ≥ 0), aplique Lagrange no interior e veja a borda (onde o produto costuma valer 0).', 12),
  ('P-TAYLOR', 'Taylor com resto', 'Polinômio de Taylor de ordem 1 ou 2, valor aproximado ou estimativa do erro.', 'P₁ = f(P) + ∇f(P)·h. Resto de Lagrange: ½·hᵀ H(ξ) h com ξ no segmento; limite as derivadas segundas no conjunto.', 13)
) as p (code, name, recognize, method, position);
insert into public.fuja_papers (id, subject_slug, exam, year, duration_min, complementary, statement_path, solution_path, position)
select id, 'calculo-2', 'p3', year::smallint, duration_min::smallint, complementary, statement_path, solution_path, position from (values
  ('MAT2454-2025-P3', 2025, null, false, 'calculo-2/p3/MAT2454-2025-P3_enunciado.pdf', 'calculo-2/p3/MAT2454-2025-P3_resolucao.pdf', 1),
  ('MAT2454-2024-P3', 2024, 120, false, 'calculo-2/p3/MAT2454-2024-P3_enunciado.pdf', 'calculo-2/p3/MAT2454-2024-P3_resolucao.pdf', 2),
  ('MAT2454-2023-P3', 2023, null, false, 'calculo-2/p3/MAT2454-2023-P3_enunciado.pdf', 'calculo-2/p3/MAT2454-2023-P3_resolucao.pdf', 3)
) as p (id, year, duration_min, complementary, statement_path, solution_path, position);
insert into public.fuja_questions (id, paper_id, number, points, summary, topics, patterns, statement_page, solution_page, voided) values
  ('MAT2454-2025-P3-Q1', 'MAT2454-2025-P3', 1, 1, 'Ponto em que o plano x + y + z = 1 tangencia o hiperboloide x² + 2y² − z² = 2.', '{plano-tangente}', '{P-PLANO}', 1, 1, false),
  ('MAT2454-2025-P3-Q2', 'MAT2454-2025-P3', 2, 1, 'Máximo de xy + z no elipsoide 4x² + y² + z² = 36.', '{lagrange}', '{P-LAGRANGE}', 1, 1, false),
  ('MAT2454-2025-P3-Q3', 'MAT2454-2025-P3', 3, 1, 'x² − 2x + y² − 2y + z² − 4z: máximo na esfera de raio √24 e mínimo na bola.', '{extremos-compacto,lagrange}', '{P-COMPACTO,P-LAGRANGE}', 1, 2, false),
  ('MAT2454-2025-P3-Q4', 'MAT2454-2025-P3', 4, 1, 'Máximo de 2x + 4y + z no cilindro x² + y² = 5 ∩ plano x + 2y − z = 0.', '{lagrange-2}', '{P-LAGRANGE2}', 1, 3, false),
  ('MAT2454-2025-P3-Q5', 'MAT2454-2025-P3', 5, 1, 'Vetor diretor da tangente a y² + z² = 2 ∩ z = x² em (−1, 1, 1).', '{reta-intersecao}', '{P-INTERSEC}', 2, 3, false),
  ('MAT2454-2025-P3-Q6', 'MAT2454-2025-P3', 6, 1, 'M + m de x² + y² − 4x na elipse cheia x² + 2y² ≤ 16.', '{extremos-compacto}', '{P-COMPACTO}', 2, 4, false),
  ('MAT2454-2025-P3-Q7', 'MAT2454-2025-P3', 7, 1, 'x³ + y³ − 3axy: número de críticos, sela em (0, 0) para todo a, e (a, a).', '{extremos-parametro,hessiana-degenerada}', '{P-PARAM,P-DEGEN}', 2, 5, false),
  ('MAT2454-2025-P3-Q8', 'MAT2454-2025-P3', 8, 1, 'f de classe C² com ∇f(0, 0) = 0: o que fxx·fyy < 0, fxx > 0 e det H = 0 garantem.', '{teoria-extremos,hessiana-degenerada}', '{P-AFIRMACOES}', 2, 6, false),
  ('MAT2454-2025-P3-Q9', 'MAT2454-2025-P3', 9, 1, 'Distância mínima à origem no cone x² + y² = z² ∩ xz = 2 (conjunto não limitado).', '{lagrange-2,distancia}', '{P-DIST,P-LAGRANGE2}', 3, 7, false),
  ('MAT2454-2025-P3-Q10', 'MAT2454-2025-P3', 10, 1, 'f = x²y + 2xy − 2y²: três pontos críticos, duas selas e um máximo.', '{extremos}', '{P-CRITICOS}', 3, 7, false),
  ('MAT2454-2024-P3-Q1', 'MAT2454-2024-P3', 1, null, 'Máximo + mínimo de x² + y² na elipse 5x² + 2xy + 5y² = 72.', '{lagrange}', '{P-LAGRANGE}', 1, 1, false),
  ('MAT2454-2024-P3-Q2', 'MAT2454-2024-P3', 2, null, 'Vetor paralelo a γ''(0) para a curva em x² − e^y + z² = 0 ∩ x + 2y + z = 1, em (0, 0, 1).', '{reta-intersecao}', '{P-INTERSEC}', 1, 2, false),
  ('MAT2454-2024-P3-Q3', 'MAT2454-2024-P3', 3, null, 'Máximo de y⁴e^(−x²−y²) no meio disco x² + y² ≤ 4, y ≥ 0, e no arco da borda.', '{extremos-compacto}', '{P-COMPACTO}', 1, 3, false),
  ('MAT2454-2024-P3-Q4', 'MAT2454-2024-P3', 4, null, 'f(P) − f(Q) como integral do gradiente no segmento, e ∇f ≡ 0 ⇒ f constante.', '{tvm-gradiente}', '{P-TVM,P-AFIRMACOES}', 2, 3, false),
  ('MAT2454-2024-P3-Q5', 'MAT2454-2024-P3', 5, null, 'Maior produto de três reais não negativos com soma 60.', '{otimizacao-aplicada,lagrange}', '{P-MODELAR,P-LAGRANGE}', 2, 4, false),
  ('MAT2454-2024-P3-Q6', 'MAT2454-2024-P3', 6, null, 'Plano tangente a x² + xy + y² − z² + 6z = 0 em (2, 1, −1).', '{plano-tangente}', '{P-PLANO}', 2, 5, false),
  ('MAT2454-2024-P3-Q7', 'MAT2454-2024-P3', 7, null, 'Elipsoide cheio: existência de extremos, gradiente normal na borda e nulo no interior.', '{teoria-extremos,extremos-compacto,lagrange}', '{P-AFIRMACOES}', 2, 5, false),
  ('MAT2454-2024-P3-Q8', 'MAT2454-2024-P3', 8, null, 'f = ax⁴/4 + y²/2 − bxy com b = 1: número e tipo dos pontos críticos conforme o sinal de a.', '{extremos-parametro,extremos}', '{P-PARAM}', 3, 6, false),
  ('MAT2454-2024-P3-Q9', 'MAT2454-2024-P3', 9, null, 'Mesma f com b = 0: (0, 0) com Hessiana degenerada para a > 0, a = 0 e a < 0.', '{extremos-parametro,hessiana-degenerada}', '{P-DEGEN,P-PARAM}', 3, 7, false),
  ('MAT2454-2024-P3-Q10', 'MAT2454-2024-P3', 10, null, 'Hessiana num ponto crítico: simetria, det > 0 e det = 0 com máximo.', '{teoria-extremos}', '{P-AFIRMACOES}', 3, 8, false),
  ('MAT2454-2024-P3-Q11', 'MAT2454-2024-P3', 11, null, 'Máximo de z na circunferência x + y + 2z = 0 ∩ x² + y² + z² = 1.', '{lagrange-2}', '{P-LAGRANGE2}', 3, 9, false),
  ('MAT2454-2023-P3-Q1', 'MAT2454-2023-P3', 1, null, 'Curva na interseção de z³ + x³ + yz + xy³ = 0 com o gráfico de f, ∇f(1, 0) = (3, 1): reta tangente em (1, 0, −1).', '{reta-intersecao}', '{P-INTERSEC}', 1, 1, false),
  ('MAT2454-2023-P3-Q2', 'MAT2454-2023-P3', 2, null, 'f = x²y(x − 2)(y − 4): pontos críticos (uma reta inteira), Hessiana e o caso degenerado (0, 0).', '{extremos,hessiana-degenerada}', '{P-CRITICOS,P-DEGEN}', 1, 1, false),
  ('MAT2454-2023-P3-Q3', 'MAT2454-2023-P3', 3, null, 'Maior e menor valor de xy·e^(−x²−y²) no quarto de disco x² + y² ≤ 2, x ≥ 0, y ≤ 0.', '{extremos-compacto,lagrange}', '{P-COMPACTO,P-LAGRANGE}', 1, 3, false),
  ('MAT2454-2023-P3-Q4', 'MAT2454-2023-P3', 4, null, 'Ponto do elipsoide x² + y² + 3z² = 21 com soma das coordenadas máxima.', '{lagrange}', '{P-LAGRANGE}', 1, 3, false);
