-- Questões do Fuja, geradas por scripts/fujas/questoes.mjs. Não edite à mão: rode o script de novo.
-- Pastas: algebra-linear-2/p2.

delete from public.fuja_taxonomies where subject_slug = 'algebra-linear-2' and exam = 'p2';
insert into public.fuja_taxonomies (subject_slug, exam, draft, summary, mock_duration_min) values
  ('algebra-linear-2', 'p2', true, 'Na Poli, a divisão do conteúdo entre P1 e P2 muda de engenharia para engenharia (o ritmo do pilar é diferente). Por isso esta matéria está organizada por blocos de conteúdo: confira no programa da sua turma quais blocos caem na sua prova.', 100);
insert into public.fuja_topics (subject_slug, exam, slug, name, group_name, position)
select 'algebra-linear-2', 'p2', slug, name, group_name, position from (values
  ('produto-interno', 'Produto interno e norma', 'Produto interno e ortogonalidade', 1),
  ('ortogonalidade', 'Ortogonalidade e complemento ortogonal', 'Produto interno e ortogonalidade', 2),
  ('projecao', 'Projeção ortogonal', 'Produto interno e ortogonalidade', 3),
  ('gram-schmidt', 'Processo de Gram-Schmidt', 'Produto interno e ortogonalidade', 4),
  ('base-ortonormal', 'Coordenadas em base ortogonal', 'Produto interno e ortogonalidade', 5),
  ('minimos-quadrados', 'Melhor aproximação em espaços de funções', 'Produto interno e ortogonalidade', 6),
  ('tl-definicao', 'Linearidade', 'Transformações lineares', 7),
  ('tl-base', 'TL determinada numa base', 'Transformações lineares', 8),
  ('nucleo-imagem', 'Núcleo, imagem e posto', 'Transformações lineares', 9),
  ('teorema-nucleo-imagem', 'Teorema do núcleo e da imagem', 'Transformações lineares', 10),
  ('injetora-sobrejetora', 'Injetividade, sobrejetividade e isomorfismo', 'Transformações lineares', 11),
  ('matriz-tl', 'Matriz de uma TL em bases', 'Transformações lineares', 12)
) as t (slug, name, group_name, position);
insert into public.fuja_patterns (subject_slug, exam, code, name, recognize, method, position)
select 'algebra-linear-2', 'p2', code, name, recognize, method, position from (values
  ('P-PI', 'Contas com produto interno dado', 'Produto interno não usual (pesos, termos cruzados) e pedido de norma, ortogonalidade ou parâmetro', 'Use SEMPRE a fórmula do enunciado, inclusive na norma; para ver se é produto interno, teste positividade primeiro (é a que mais falha).', 1),
  ('P-PERP', 'Complemento ortogonal', 'S dado por sistema ou geradores; pedem base ou dimensão de S⊥', 'S dado por sistema homogêneo: S⊥ = espaço das linhas (escalone e pegue as linhas não nulas). dim S⊥ = dim V − dim S.', 2),
  ('P-PROJ', 'Projeção ortogonal', 'proj_S v, decomposição v = w₁ + w₂, v − (au₁ + bu₂) ∈ S⊥', 'Base ortogonal: some ⟨v,uᵢ⟩/‖uᵢ‖² uᵢ. Base não ortogonal: resolva o sistema de Gram [⟨uᵢ,uⱼ⟩][coef] = [⟨uᵢ,v⟩] ou ortogonalize antes.', 3),
  ('P-APROX', 'Minimizar uma integral', '∫(f − combinação)² mínima, ou raiz dela', 'É distância ao quadrado: a resposta é a projeção de f no subespaço, com ⟨f,g⟩ = ∫fg no intervalo dado. Use paridade para zerar produtos internos.', 4),
  ('P-GS', 'Gram-Schmidt', 'Base dada e pedido de vetor da base ortogonal/ortonormal', 'vₖ = uₖ − Σ ⟨uₖ,vᵢ⟩/‖vᵢ‖² vᵢ, na ordem dada; normalize só se pedirem. Produto interno por valores em pontos: vire vetores de Rⁿ.', 5),
  ('P-COORD', 'Coordenadas em base ortogonal', 'Base ortonormal (ou ortogonal com normas dadas) e pedido de coordenadas ou produto interno', 'Ortonormal: coordenada = ⟨v, eᵢ⟩. Ortogonal: ⟨Σaᵢeᵢ, Σbᵢeᵢ⟩ = Σ aᵢbᵢ‖eᵢ‖². Não resolva sistema.', 6),
  ('P-TL-BASE', 'TL dada numa base', 'T conhecida em alguns vetores; pedem T de outro vetor', 'Escreva o vetor como combinação dos vetores dados (sistema) e aplique linearidade.', 7),
  ('P-NUCLEO', 'Núcleo, imagem e posto', 'T por fórmula ou matriz; pedem núcleo, imagem, dimensão ou parâmetro', 'Monte a matriz e escalone: posto = dim Im; dim Ker = dim domínio − posto. Parâmetros: imponha o posto pedido.', 8),
  ('P-MATRIZ', 'Matriz em bases', '[T]_BC dada; pedem T(v) ou propriedades', 'Coordenadas de v em B → multiplica → coordenadas em C → volta à canônica. Com B ≠ C, [T]_BC² não é [T²].', 9),
  ('P-AFIRMACOES', 'Verdadeiro ou falso teórico', 'Afirmações (I), (II), (III) sobre existência de TL, dimensões, ortogonalidade', 'Para cada uma: conta de dimensão (núcleo + imagem; ortogonais não nulos são LI) ou contraexemplo pequeno em R² ou R³.', 10)
) as p (code, name, recognize, method, position);
insert into public.fuja_papers (id, subject_slug, exam, year, duration_min, complementary, statement_path, solution_path, position)
select id, 'algebra-linear-2', 'p2', year::smallint, duration_min::smallint, complementary, statement_path, solution_path, position from (values
  ('MAT3458-2025-P2', 2025, null, false, 'algebra-linear-2/p2/MAT3458-2025-P2_enunciado.pdf', 'algebra-linear-2/p2/MAT3458-2025-P2_resolucao.pdf', 1),
  ('MAT3458-2024-P2', 2024, null, false, 'algebra-linear-2/p2/MAT3458-2024-P2_enunciado.pdf', 'algebra-linear-2/p2/MAT3458-2024-P2_resolucao.pdf', 2),
  ('MAT3458-2023-P2', 2023, null, false, 'algebra-linear-2/p2/MAT3458-2023-P2_enunciado.pdf', 'algebra-linear-2/p2/MAT3458-2023-P2_resolucao.pdf', 3)
) as p (id, year, duration_min, complementary, statement_path, solution_path, position);
insert into public.fuja_questions (id, paper_id, number, points, summary, topics, patterns, statement_page, solution_page, voided) values
  ('MAT3458-2025-P2-Q1', 'MAT3458-2025-P2', 1, 0.714, 'T: P₂ → R² dada numa base: soma das coordenadas de T(4 − 3x + 2x²).', '{tl-base}', '{P-TL-BASE}', 1, 1, false),
  ('MAT3458-2025-P2-Q2', 'MAT3458-2025-P2', 2, 0.714, 'Minimizar ∫(sen x − ax − b)² em [−π/2, π/2].', '{minimos-quadrados,projecao}', '{P-APROX}', 1, 2, false),
  ('MAT3458-2025-P2-Q3', 'MAT3458-2025-P2', 3, 0.714, 'Núcleo de T: R³ → R²; razão (a + b)/c.', '{nucleo-imagem}', '{P-NUCLEO}', 1, 2, false),
  ('MAT3458-2025-P2-Q4', 'MAT3458-2025-P2', 4, 0.714, 'Qual vetor está na imagem de T: R³ → R³.', '{nucleo-imagem}', '{P-NUCLEO}', 2, 3, false),
  ('MAT3458-2025-P2-Q5', 'MAT3458-2025-P2', 5, 0.714, 'dim S⊥ para S dado por três equações (uma redundante) em R⁴.', '{ortogonalidade,teorema-nucleo-imagem}', '{P-PERP}', 2, 4, false),
  ('MAT3458-2025-P2-Q6', 'MAT3458-2025-P2', 6, 0.714, 'V/F sobre ortogonalidade em P₂ com dois produtos internos diferentes.', '{produto-interno,ortogonalidade}', '{P-AFIRMACOES}', 2, 4, false),
  ('MAT3458-2025-P2-Q7', 'MAT3458-2025-P2', 7, 0.714, 'Condição em a, b para {u, v, w} ortogonal em R⁴.', '{ortogonalidade}', '{P-PI}', 2, 5, false),
  ('MAT3458-2025-P2-Q8', 'MAT3458-2025-P2', 8, 0.714, 'Matriz de T em bases B e C: calcular T(1,2,3).', '{matriz-tl}', '{P-MATRIZ}', 3, 6, false),
  ('MAT3458-2025-P2-Q9', 'MAT3458-2025-P2', 9, 0.714, 'T: R² → P₂ com núcleo de dimensão 1: comparar dimensões.', '{teorema-nucleo-imagem,injetora-sobrejetora}', '{P-AFIRMACOES}', 3, 6, false),
  ('MAT3458-2025-P2-Q10', 'MAT3458-2025-P2', 10, 0.714, 'Base de W⊥ para W dado por sistema em R⁴.', '{ortogonalidade}', '{P-PERP}', 3, 7, false),
  ('MAT3458-2025-P2-Q11', 'MAT3458-2025-P2', 11, 0.714, 'V/F sobre operadores injetores/sobrejetores em dimensão finita.', '{injetora-sobrejetora,teorema-nucleo-imagem}', '{P-AFIRMACOES}', 4, 8, false),
  ('MAT3458-2025-P2-Q12', 'MAT3458-2025-P2', 12, 0.714, 'Operador com matriz [[0,1],[1,0]] em bases B ≠ C: quais afirmações valem.', '{matriz-tl,injetora-sobrejetora}', '{P-MATRIZ}', 4, 9, false),
  ('MAT3458-2025-P2-Q13', 'MAT3458-2025-P2', 13, 0.714, 'Projeção de (0,1,1) em S ⊂ R³ de base não ortogonal.', '{projecao,gram-schmidt}', '{P-PROJ}', 4, 10, false),
  ('MAT3458-2025-P2-Q14', 'MAT3458-2025-P2', 14, 0.714, 'Projeção de t + 2t² em P₁ com produto interno integral em [−2, 2].', '{minimos-quadrados,projecao}', '{P-APROX}', 5, 10, false),
  ('MAT3458-2024-P2-Q1', 'MAT3458-2024-P2', 1, 0.714, 'S dado por sistema homogêneo em R⁴; (1,1,a,b) ∈ S⊥: calcular a + b.', '{ortogonalidade}', '{P-PERP}', 1, 1, false),
  ('MAT3458-2024-P2-Q2', 'MAT3458-2024-P2', 2, 0.714, 'Projeção de v ∈ R⁵ em S = [u₁, u₂] (base não ortogonal): a + b.', '{projecao}', '{P-PROJ}', 1, 2, false),
  ('MAT3458-2024-P2-Q3', 'MAT3458-2024-P2', 3, 0.714, 'Minimizar ∫(sen x − ax − b)² em [−π, π]: projeção de sen x em [1, x].', '{minimos-quadrados,projecao}', '{P-APROX}', 2, 2, false),
  ('MAT3458-2024-P2-Q4', 'MAT3458-2024-P2', 4, 0.714, 'T: R² → M₂(R) dada em (1,2) e (2,1): soma das entradas de T(1,1).', '{tl-base}', '{P-TL-BASE}', 2, 3, false),
  ('MAT3458-2024-P2-Q5', 'MAT3458-2024-P2', 5, 0.714, 'Gram-Schmidt em P₂ com ⟨p,q⟩ = Σ p(k)q(k), k ∈ {−1,0,1}: soma dos coeficientes de q₃.', '{gram-schmidt,produto-interno}', '{P-GS}', 2, 4, false),
  ('MAT3458-2024-P2-Q6', 'MAT3458-2024-P2', 6, 0.714, 'V/F: ortogonais em R²³⁷, núcleo da projeção em U⊥, existência de TL R² → P₃.', '{ortogonalidade,teorema-nucleo-imagem,tl-base}', '{P-AFIRMACOES}', 3, 5, false),
  ('MAT3458-2024-P2-Q7', 'MAT3458-2024-P2', 7, 0.714, 'Quais funções são lineares: operador diferencial, X ↦ A X B, polinômio de matriz.', '{tl-definicao}', '{P-AFIRMACOES}', 3, 6, false),
  ('MAT3458-2024-P2-Q8', 'MAT3458-2024-P2', 8, 0.714, 'W = {p ∈ P₃ : p(0) = p''''(0) = 0}: existência de TL com núcleo W e imagem dada.', '{teorema-nucleo-imagem,nucleo-imagem}', '{P-AFIRMACOES}', 3, 7, false),
  ('MAT3458-2024-P2-Q9', 'MAT3458-2024-P2', 9, 0.714, 'T: R³ → R⁴ com parâmetros a, b; dim Ker = 1: calcular a + b.', '{nucleo-imagem,teorema-nucleo-imagem}', '{P-NUCLEO}', 4, 8, false),
  ('MAT3458-2024-P2-Q10', 'MAT3458-2024-P2', 10, 0.714, 'T: R⁴ → P₃ dada por fórmula: dimensão da imagem.', '{nucleo-imagem,matriz-tl}', '{P-NUCLEO}', 4, 8, false),
  ('MAT3458-2024-P2-Q11', 'MAT3458-2024-P2', 11, 0.714, 'Produto interno não usual em R²: x ⊥ u e ⟨x, v⟩ = −7; calcular ‖x‖.', '{produto-interno,ortogonalidade}', '{P-PI}', 4, 9, false),
  ('MAT3458-2024-P2-Q12', 'MAT3458-2024-P2', 12, 0.714, 'S₁ e S₂ mutuamente ortogonais: qual inclusão ou identidade vale.', '{ortogonalidade}', '{P-AFIRMACOES}', 4, 10, false),
  ('MAT3458-2024-P2-Q13', 'MAT3458-2024-P2', 13, 0.714, 'T: P₂ → P₄ com imagem gerada por três polinômios; T não injetora: calcular ab.', '{injetora-sobrejetora,teorema-nucleo-imagem}', '{P-NUCLEO}', 5, 10, false),
  ('MAT3458-2024-P2-Q14', 'MAT3458-2024-P2', 14, 0.714, 'Coordenadas de um vetor em base ortonormal de R⁴: combinação √7α + √119β + √51γ + √3δ.', '{base-ortonormal}', '{P-COORD}', 5, 11, false),
  ('MAT3458-2023-P2-Q1', 'MAT3458-2023-P2', 1, 0.714, 'Quais expressões definem produto interno em R².', '{produto-interno}', '{P-PI}', 1, 1, false),
  ('MAT3458-2023-P2-Q2', 'MAT3458-2023-P2', 2, 0.714, 'S⊥ de S = [1+x, x²] em P₂ com produto interno integral em [−1, 1].', '{ortogonalidade,produto-interno}', '{P-PERP}', 1, 2, false),
  ('MAT3458-2023-P2-Q3', 'MAT3458-2023-P2', 3, 0.714, 'Projeção de (1,3,3,1) em S = [u₁, u₂] de R⁴ (base não ortogonal).', '{projecao}', '{P-PROJ}', 2, 2, false),
  ('MAT3458-2023-P2-Q4', 'MAT3458-2023-P2', 4, 0.714, 'Minimizar ∫(a sen x + b cos x + c cos 2x − x)²: projeção de x em base trigonométrica.', '{minimos-quadrados,projecao}', '{P-APROX}', 2, 3, false),
  ('MAT3458-2023-P2-Q5', 'MAT3458-2023-P2', 5, 0.714, 'Produto interno não usual em R²: (1, t) base de [(2,1)]⊥.', '{produto-interno,ortogonalidade}', '{P-PI}', 2, 4, false),
  ('MAT3458-2023-P2-Q6', 'MAT3458-2023-P2', 6, 0.714, 'Decompor v = w₁ + w₂ com W de base ortogonal em R³.', '{projecao,ortogonalidade}', '{P-PROJ}', 2, 4, false),
  ('MAT3458-2023-P2-Q7', 'MAT3458-2023-P2', 7, 0.714, 'Gram-Schmidt em R³: primeira coordenada de v₃ normalizado.', '{gram-schmidt}', '{P-GS}', 3, 5, false),
  ('MAT3458-2023-P2-Q8', 'MAT3458-2023-P2', 8, 0.714, 'TL em P₂ dada numa base: coeficiente de x em T(4 − x + 3x²).', '{tl-base}', '{P-TL-BASE}', 3, 6, false),
  ('MAT3458-2023-P2-Q9', 'MAT3458-2023-P2', 9, 0.714, 'T(p) = (p(0), p(1), p''(1)): injetividade/bijetividade.', '{injetora-sobrejetora,nucleo-imagem}', '{P-NUCLEO}', 3, 6, false),
  ('MAT3458-2023-P2-Q10', 'MAT3458-2023-P2', 10, 0.714, 'T: R³ → P₁ dada numa base: dimensão do núcleo e condição sobre (1, b, c).', '{nucleo-imagem,tl-base}', '{P-NUCLEO}', 3, 7, false),
  ('MAT3458-2023-P2-Q11', 'MAT3458-2023-P2', 11, 0.714, 'Produto interno em base ortogonal com normas dadas.', '{base-ortonormal,produto-interno}', '{P-COORD}', 4, 8, false),
  ('MAT3458-2023-P2-Q12', 'MAT3458-2023-P2', 12, 0.714, 'Coordenadas de (1,0,1,0) em base ortonormal de R⁴.', '{base-ortonormal}', '{P-COORD}', 4, 8, false),
  ('MAT3458-2023-P2-Q13', 'MAT3458-2023-P2', 13, 0.714, 'dim S⊥ para S = matrizes simétricas em M₃ com ⟨A,B⟩ = tr(AᵗB).', '{ortogonalidade,teorema-nucleo-imagem}', '{P-PERP}', 4, 9, false),
  ('MAT3458-2023-P2-Q14', 'MAT3458-2023-P2', 14, 0.714, 'V/F: soma de projeções, vetor ortogonal a uma base, conjunto gerador vs. base.', '{projecao,ortogonalidade}', '{P-AFIRMACOES}', 5, 10, false);
