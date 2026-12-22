-- Questões do Fuja, geradas por scripts/fujas/questoes.mjs. Não edite à mão: rode o script de novo.
-- Pastas: algebra-linear-2/p2, algebra-linear-2/p3, algoritmos-ed/p3, calculo-4/p3, circuitos-2/p3, eletromagnetismo/p3, estatistica/p3, fisica-2/p2, fisica-2/p3, fisica-4/p2, fisica-4/p3, lab-poo/p3, materiais/p3, mecanica-1/p2, mecanica-1/p3, mecanica-fluidos-1/p2, mecanica-fluidos-1/p3, resistencia-materiais-1/p3, sistemas-digitais-1/p3, sistemas-digitais-2/p3.

delete from public.fuja_taxonomies where subject_slug = 'algebra-linear-2' and exam = 'p2';
insert into public.fuja_taxonomies (subject_slug, exam, draft, summary) values
  ('algebra-linear-2', 'p2', true, 'Na Poli, a divisão do conteúdo entre P1 e P2 muda de engenharia para engenharia (o ritmo do pilar é diferente). Por isso esta matéria está organizada por blocos de conteúdo: confira no programa da sua turma quais blocos caem na sua prova.');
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

delete from public.fuja_taxonomies where subject_slug = 'algebra-linear-2' and exam = 'p3';
insert into public.fuja_taxonomies (subject_slug, exam, draft, summary) values
  ('algebra-linear-2', 'p3', true, 'A P3 de Álgebra Linear II cobre o que vem depois da P2 (produto interno e TL básicas). Nas P3 de 2023 a 2025 isso foi matriz de TL em bases e mudança de base, autovalores e diagonalização, potências de matriz e, em 2025, sistemas de EDOs. Operadores simétricos, cônicas, quádricas e espaços complexos só aparecem nas P3 de 2016 a 2019.');
insert into public.fuja_topics (subject_slug, exam, slug, name, group_name, position)
select 'algebra-linear-2', 'p3', slug, name, group_name, position from (values
  ('matriz-tl', 'Matriz de uma TL em bases', 'Transformações lineares e bases', 1),
  ('mudanca-base', 'Mudança de base', 'Transformações lineares e bases', 2),
  ('composta-inversa', 'Composta e inversa em bases', 'Transformações lineares e bases', 3),
  ('nucleo-imagem', 'Núcleo, imagem e posto', 'Transformações lineares e bases', 4),
  ('polinomio-caracteristico', 'Polinômio característico e autovalores', 'Autovalores e diagonalização', 5),
  ('traco-det', 'Traço e determinante (soma e produto dos autovalores)', 'Autovalores e diagonalização', 6),
  ('autovetores', 'Autovetores e autoespaços', 'Autovalores e diagonalização', 7),
  ('diagonalizacao', 'Critério de diagonalização (MG = MA)', 'Autovalores e diagonalização', 8),
  ('potencia-matriz', 'Potências de matriz', 'Aplicações', 9),
  ('edo-sistemas', 'Sistemas de EDOs X'' = AX', 'Aplicações', 10),
  ('operadores-simetricos', 'Operadores simétricos e bases ortonormais', 'Só nas P3 até 2019', 11),
  ('conicas-quadricas', 'Cônicas e quádricas', 'Só nas P3 até 2019', 12),
  ('espacos-complexos', 'Espaços sobre C e autovalores complexos', 'Só nas P3 até 2019', 13),
  ('projecao', 'Produto interno e projeção (revisão)', 'Só nas P3 até 2019', 14)
) as t (slug, name, group_name, position);
insert into public.fuja_patterns (subject_slug, exam, code, name, recognize, method, position)
select 'algebra-linear-2', 'p3', code, name, recognize, method, position from (values
  ('P-MATRIZ-TL', 'Montar [T]_BC', 'T dada por fórmula (polinômios, derivada, matrizes 2×2) e duas bases; pedem uma entrada, a soma de uma linha, o traço ou o determinante de [T]_BC.', 'Aplique T em cada vetor de B, escreva o resultado em coordenadas de C (pequeno sistema) e ponha como COLUNA. Se só pedem uma linha, calcule só aquela coordenada.', 1),
  ('P-MUDBASE', 'Trocar de base', 'Aparecem duas bases, [I]_BC, ou a matriz de T numa base e pedem em outra (ou pedem um vetor da base).', 'Colunas de [I]_BC = vetores de B escritos em C. Encadeie: [T]_B''C'' = [I]_CC''·[T]_BC·[I]_B''B (o índice de dentro cancela). [I]_CB = [I]_BC⁻¹.', 2),
  ('P-COMPOSTA', 'Composta, inversa e determinante', 'Pedem [S∘T], [T∘T], [S⁻¹∘T] ou se T³ é bijetora, com matrizes em bases diferentes.', '[S∘T]_BD = [S]_CD·[T]_BC: a base do meio tem de coincidir; se não coincide, ponha um [I] no meio. [T⁻¹]_CB = ([T]_BC)⁻¹. Se só pedem det, multiplique os determinantes.', 3),
  ('P-NUCLEO', 'Núcleo e imagem pela matriz', '[T]_BC dada (às vezes com parâmetro); pedem base do núcleo, dim Ker, ou quando um vetor está na imagem.', 'Escalone a matriz. Núcleo: as soluções são coordenadas em B; volte para o vetor. Imagem: gerada pelas colunas (em C); dim Im = posto, dim Ker = dim V − posto.', 4),
  ('P-AUTOVAL', 'Autovalores pelo traço e determinante', 'Pedem soma ou produto dos autovalores, ou quais são, com T dada por [T]_BC ou [T]_can,B.', 'Soma = traço e produto = det de [T]_B, com a MESMA base na saída e na chegada. Se a matriz dada mistura bases, converta antes: [T]_B = [I]_CB·[T]_BC.', 5),
  ('P-TL-AUTOVET', 'T a partir de autovetores', 'Dão autovetores com seus autovalores (ou vetores do núcleo) e pedem T(v), [T]_can ou um parâmetro.', 'Escreva v como combinação dos autovetores e multiplique cada parcela pelo seu autovalor (núcleo = autovalor 0). Para achar parâmetros: imponha [T]·v = λ·v.', 6),
  ('P-DIAG-PARAM', 'Diagonalizável se e só se (parâmetro)', 'Matriz (quase sempre triangular) com parâmetros a, b; ''é diagonalizável se, e somente se''.', 'Autovalores na diagonal. Para o autovalor repetido λ com MA = m, imponha posto(A − λI) = n − m (linhas proporcionais). Os simples não dão condição.', 7),
  ('P-DIAG-TEORIA', 'Diagonalizável? (matrizes e polinômios)', 'Várias matrizes, ou o polinômio característico e dimensões de autoespaços; pedem qual é diagonalizável, dim Im T ou qual polinômio é impossível.', 'Fatore p(t). Raiz complexa: não diagonaliza sobre R. Para cada λ: 1 ≤ dim Ker(T − λI) ≤ MA(λ); diagonaliza sse todas as igualdades valem. dim Ker T = MG(0), dim Im T = n − MG(0).', 8),
  ('P-POTENCIA', 'Potência Aⁿ', 'Aⁿ com n grande (100, 2023, 2025) e pedido de uma soma de entradas.', 'Diagonalize: Aⁿ = P·Dⁿ·P⁻¹. Atalho: soma de uma linha = A·(1,…,1); escreva o vetor da conta na base de autovetores e use λⁿ.', 9),
  ('P-EDO', 'Sistema X'' = AX', 'X''(t) = AX(t) com A diagonalizável (ou A = PDP⁻¹ dada) e condição inicial.', 'X(t) = Σ cᵢ e^(λᵢt) vᵢ; as constantes saem de P·c = X(0). Autovalor 0 dá parcela constante. Confira X(0) na resposta.', 10),
  ('P-AFIRMACOES', 'Verdadeiro ou falso teórico', 'Afirmações (I), (II), (III) sobre autovalores, diagonalização, operadores ou soluções de EDO.', 'Para cada uma: definição (T v = λ v, v ≠ 0) ou contraexemplo 2×2: Jordan [[1,1],[0,1]], rotação [[0,−1],[1,0]], diag(1,2). ''Raízes reais'' não basta: confira MG.', 11),
  ('P-SIM', 'Operador simétrico (até 2019)', 'Operador simétrico com alguns autovetores ou autoespaços dados; pedem T(v) ou [T]_can.', 'Autoespaços de autovalores distintos são ortogonais: o que falta é o complemento ortogonal do que foi dado. Monte a base ortonormal e use [T]_can = P·D·Pᵀ.', 12),
  ('P-CONICA', 'Cônica ou quádrica (até 2019)', 'Equação do 2º grau em x, y (ou x, y, z) com termo cruzado; pedem o tipo, a equação reduzida ou um parâmetro.', 'Autovalores da matriz da forma quadrática: mesmos sinais = elipse (ou elipsoide), sinais opostos = hipérbole, um zero = parábola. Gire com a base ortonormal de autovetores e complete quadrados.', 13),
  ('P-COMPLEXO', 'Autovalor complexo (até 2019)', 'Matriz real com autovalor a + bi e autovetor complexo dado; pedem solução real de X'' = AX ou Aⁿ.', 'Os autovalores vêm em pares conjugados. Solução real: parte real e parte imaginária de e^((a+bi)t)·v. Para Aⁿ, use λⁿ na forma polar.', 14)
) as p (code, name, recognize, method, position);
insert into public.fuja_papers (id, subject_slug, exam, year, duration_min, complementary, statement_path, solution_path, position)
select id, 'algebra-linear-2', 'p3', year::smallint, duration_min::smallint, complementary, statement_path, solution_path, position from (values
  ('MAT3458-2025-P3', 2025, null, false, 'algebra-linear-2/p3/MAT3458-2025-P3_enunciado.pdf', 'algebra-linear-2/p3/MAT3458-2025-P3_resolucao.pdf', 1),
  ('MAT3458-2024-P3', 2024, 120, false, 'algebra-linear-2/p3/MAT3458-2024-P3_enunciado.pdf', 'algebra-linear-2/p3/MAT3458-2024-P3_resolucao.pdf', 2),
  ('MAT3458-2023-P3', 2023, null, false, 'algebra-linear-2/p3/MAT3458-2023-P3_enunciado.pdf', 'algebra-linear-2/p3/MAT3458-2023-P3_resolucao.pdf', 3)
) as p (id, year, duration_min, complementary, statement_path, solution_path, position);
insert into public.fuja_questions (id, paper_id, number, points, summary, topics, patterns, statement_page, solution_page, voided) values
  ('MAT3458-2025-P3-Q1', 'MAT3458-2025-P3', 1, 0.71, '[v]_C = A[v]_B com B canônica: soma da 1ª coluna de A.', '{mudanca-base}', '{P-MUDBASE}', 1, 1, false),
  ('MAT3458-2025-P3-Q2', 'MAT3458-2025-P3', 2, 0.71, 'Y'' = AY com A diagonalizável: limites e constância de y₁(t) conforme os autovalores.', '{edo-sistemas}', '{P-AFIRMACOES,P-EDO}', 1, 2, false),
  ('MAT3458-2025-P3-Q3', 'MAT3458-2025-P3', 3, 0.71, '[T]_BC em P₂(R) com C = {x, 1+x, 1−x²}: soma dos autovalores.', '{traco-det,mudanca-base}', '{P-AUTOVAL,P-MUDBASE}', 1, 2, false),
  ('MAT3458-2025-P3-Q4', 'MAT3458-2025-P3', 4, 0.71, 'p(t) = −t(t²−1)² em R⁵: qual afirmação é falsa (dimensões de autoespaços e imagens).', '{polinomio-caracteristico,autovetores,nucleo-imagem}', '{P-DIAG-TEORIA}', 2, 3, false),
  ('MAT3458-2025-P3-Q5', 'MAT3458-2025-P3', 5, 0.71, 'X'' = AX com A = PDP⁻¹ dada (autovalores −1, −1, 0) e X(0) = (0,0,7): X(ln 2).', '{edo-sistemas}', '{P-EDO}', 2, 4, false),
  ('MAT3458-2025-P3-Q6', 'MAT3458-2025-P3', 6, 0.71, 'Matriz 3×3 não simétrica: diagonalizável? quantos autovalores? autovetores ortogonais?', '{diagonalizacao,autovetores}', '{P-DIAG-TEORIA}', 2, 5, false),
  ('MAT3458-2025-P3-Q7', 'MAT3458-2025-P3', 7, 0.71, 'p(t) = −t²(t−1)(t²−4) em dimensão 5: diagonalizável se e só se dim Im T = 3.', '{diagonalizacao,nucleo-imagem}', '{P-DIAG-TEORIA}', 3, 5, false),
  ('MAT3458-2025-P3-Q8', 'MAT3458-2025-P3', 8, 0.71, 'Triangular com a, b: diagonalizável se e só se ab = −8.', '{diagonalizacao}', '{P-DIAG-PARAM}', 3, 6, false),
  ('MAT3458-2025-P3-Q9', 'MAT3458-2025-P3', 9, 0.71, '[[−2,1],[−6,5]]^2025 = [[a,b],[c,d]]: 5(a − b + c − d).', '{potencia-matriz}', '{P-POTENCIA}', 3, 7, false),
  ('MAT3458-2025-P3-Q10', 'MAT3458-2025-P3', 10, 0.71, 'v autovetor de T: S(v) autovetor se ST = TS; v ∈ Ker S; S∘T = I.', '{autovetores}', '{P-AFIRMACOES}', 3, 7, false),
  ('MAT3458-2025-P3-Q11', 'MAT3458-2025-P3', 11, 0.71, 'Dois autovetores do autovalor 2 e (1,0,0) no núcleo: T(4, −1, 5).', '{autovetores}', '{P-TL-AUTOVET}', 4, 8, false),
  ('MAT3458-2025-P3-Q12', 'MAT3458-2025-P3', 12, 0.71, 'Afirmações sobre p(t): n raízes reais? p(0) = 0 ⇒ não injetor? mesmo p(t) ⇒ mesmo operador?', '{polinomio-caracteristico}', '{P-AFIRMACOES}', 4, 9, false),
  ('MAT3458-2025-P3-Q13', 'MAT3458-2025-P3', 13, 0.71, 'Autoespaços dados por geradores com α, β em P₂(R): diagonalizável se e só se αβ ≠ 2.', '{diagonalizacao,autovetores}', '{P-DIAG-TEORIA}', 4, 9, false),
  ('MAT3458-2025-P3-Q14', 'MAT3458-2025-P3', 14, 0.71, 'dim Ker(T − 2I) = 3 e dim Ker(T + 2I) = 1 em dimensão 6: qual polinômio é impossível.', '{diagonalizacao,polinomio-caracteristico}', '{P-DIAG-TEORIA}', 4, 10, false),
  ('MAT3458-2024-P3-Q1', 'MAT3458-2024-P3', 1, 0.71, 'A = [[2,1],[1,2]]: soma da 1ª linha de A¹⁰⁰.', '{potencia-matriz,autovetores}', '{P-POTENCIA}', 1, 1, false),
  ('MAT3458-2024-P3-Q2', 'MAT3458-2024-P3', 2, 0.71, 'det de [S⁻¹∘T]_C,can com T e S em bases diferentes.', '{composta-inversa,mudanca-base,traco-det}', '{P-COMPOSTA,P-MUDBASE}', 1, 2, false),
  ('MAT3458-2024-P3-Q3', 'MAT3458-2024-P3', 3, 0.71, 'Triangular com a, b: diagonalizável se e só se a = b.', '{diagonalizacao}', '{P-DIAG-PARAM}', 1, 2, false),
  ('MAT3458-2024-P3-Q4', 'MAT3458-2024-P3', 4, 0.71, 'S + T de P₂(R) em R², com T dada na base {t, t², 1}: dim Im e núcleo.', '{matriz-tl,nucleo-imagem}', '{P-NUCLEO,P-MATRIZ-TL}', 2, 3, false),
  ('MAT3458-2024-P3-Q5', 'MAT3458-2024-P3', 5, 0.71, 'Três matrizes (2×2, 3×3, 4×4): quais são diagonalizáveis.', '{diagonalizacao,polinomio-caracteristico}', '{P-DIAG-TEORIA}', 2, 4, false),
  ('MAT3458-2024-P3-Q6', 'MAT3458-2024-P3', 6, 0.71, 'p(t) = t²(t−1)³(t+1)(t²+bt+c) em dimensão 8: três afirmações.', '{diagonalizacao,polinomio-caracteristico}', '{P-AFIRMACOES}', 2, 5, false),
  ('MAT3458-2024-P3-Q7', 'MAT3458-2024-P3', 7, 0.71, '[T]_BC 3×4 com parâmetros a, b: dim Ker = 2 se e só se a = b = 0.', '{nucleo-imagem}', '{P-NUCLEO}', 3, 6, false),
  ('MAT3458-2024-P3-Q8', 'MAT3458-2024-P3', 8, 0.71, 'T: P₂(R) → M₂(R) por valores e derivadas; base C não canônica: soma da 1ª linha de [T]_BC.', '{matriz-tl}', '{P-MATRIZ-TL}', 3, 6, false),
  ('MAT3458-2024-P3-Q9', 'MAT3458-2024-P3', 9, 0.71, '[T]_B dada com p₁''(0) = 4: q = T(2p₂ − p₃) e q''(0).', '{matriz-tl}', '{P-MATRIZ-TL}', 3, 7, false),
  ('MAT3458-2024-P3-Q10', 'MAT3458-2024-P3', 10, 0.71, '[T]_can e [T]_can,B dadas: achar v₁ = (a, b).', '{mudanca-base}', '{P-MUDBASE}', 4, 8, false),
  ('MAT3458-2024-P3-Q11', 'MAT3458-2024-P3', 11, 0.71, '[T]_B = [[2, a],[−1, b]] com autovetores (1,1)_B e (2,1)_B: a + b.', '{autovetores}', '{P-TL-AUTOVET}', 4, 9, false),
  ('MAT3458-2024-P3-Q12', 'MAT3458-2024-P3', 12, 0.71, '[T]_BC com C = permutação de B: quantos autovalores e qual a soma.', '{traco-det,mudanca-base,polinomio-caracteristico}', '{P-AUTOVAL,P-MUDBASE}', 4, 9, false),
  ('MAT3458-2024-P3-Q13', 'MAT3458-2024-P3', 13, 0.71, 'Afirmações: [T]_BC invertível ⇒ T³ bijetora; p(t) dado ⇒ diagonalizável?; [T]_BC diagonalizável ⇒ T diagonalizável?', '{diagonalizacao,mudanca-base}', '{P-AFIRMACOES}', 4, 10, false),
  ('MAT3458-2024-P3-Q14', 'MAT3458-2024-P3', 14, 0.71, 'p(t) = t² − 2t, (1,1) ∈ Ker T e (1,3) autovetor: T(5, 11).', '{autovetores}', '{P-TL-AUTOVET}', 5, 11, false),
  ('MAT3458-2023-P3-Q1', 'MAT3458-2023-P3', 1, 0.71, 'T(p) = (p(0), p''(1)) de P₂(R) em R²: soma da 1ª linha de [T]_BC.', '{matriz-tl}', '{P-MATRIZ-TL}', 1, 1, false),
  ('MAT3458-2023-P3-Q2', 'MAT3458-2023-P3', 2, 0.71, 'Bases B e C relacionadas; [T]_BC dada: traço de [T∘T]_BC.', '{composta-inversa,mudanca-base}', '{P-COMPOSTA,P-MUDBASE}', 1, 2, false),
  ('MAT3458-2023-P3-Q3', 'MAT3458-2023-P3', 3, 0.71, '[T]_BC 3×3 com B = {t²+1, t−1, t+2}: base do núcleo.', '{nucleo-imagem,matriz-tl}', '{P-NUCLEO}', 1, 2, false),
  ('MAT3458-2023-P3-Q4', 'MAT3458-2023-P3', 4, 0.71, '[T]_CD e [T]_BD dadas: achar x₁, 1ª coordenada do 1º vetor de B.', '{mudanca-base,composta-inversa}', '{P-MUDBASE,P-COMPOSTA}', 2, 3, false),
  ('MAT3458-2023-P3-Q5', 'MAT3458-2023-P3', 5, 0.71, 'Derivada em V = [sen t, cos t, e^(2t)]: det [T]_B.', '{matriz-tl,traco-det}', '{P-MATRIZ-TL}', 2, 4, false),
  ('MAT3458-2023-P3-Q6', 'MAT3458-2023-P3', 6, 0.71, 'Autovetores (1,1,1), (1,1,0), (1,0,0) com autovalores 2, 3, 4: T(1,2,3).', '{autovetores}', '{P-TL-AUTOVET}', 2, 5, false),
  ('MAT3458-2023-P3-Q7', 'MAT3458-2023-P3', 7, 0.71, 'A = [[2,1],[1,2]]: soma da 1ª coluna de A^2023.', '{potencia-matriz,diagonalizacao}', '{P-POTENCIA}', 3, 5, false),
  ('MAT3458-2023-P3-Q8', 'MAT3458-2023-P3', 8, 0.71, 'Matriz triangular com parâmetro a: diagonalizável se e só se a = −6.', '{diagonalizacao}', '{P-DIAG-PARAM}', 3, 6, false),
  ('MAT3458-2023-P3-Q9', 'MAT3458-2023-P3', 9, 0.71, 'Afirmações: 0 autovalor ⇔ det = 0; autovalor de A⁻¹; 3 autovalores distintos.', '{polinomio-caracteristico,diagonalizacao}', '{P-AFIRMACOES}', 3, 7, false),
  ('MAT3458-2023-P3-Q10', 'MAT3458-2023-P3', 10, 0.71, 'Afirmações: det < 0 em 2×2; diagonalizáveis são semelhantes?; p(t) = −(t−1)²(t−2).', '{diagonalizacao}', '{P-AFIRMACOES,P-DIAG-TEORIA}', 3, 8, false),
  ('MAT3458-2023-P3-Q11', 'MAT3458-2023-P3', 11, 0.71, 'P⁻¹AP = D com P parcialmente desconhecida: a + b + c + d.', '{autovetores,diagonalizacao}', '{P-TL-AUTOVET}', 4, 8, false),
  ('MAT3458-2023-P3-Q12', 'MAT3458-2023-P3', 12, 0.71, '[T]_can,B dada: produto dos autovalores (det de [T]_B, não da matriz dada).', '{traco-det,mudanca-base}', '{P-AUTOVAL,P-MUDBASE}', 4, 9, false),
  ('MAT3458-2023-P3-Q13', 'MAT3458-2023-P3', 13, 0.71, '[T]_BC e [I]_B''B dadas: traço de [T]_B''C.', '{mudanca-base,composta-inversa}', '{P-MUDBASE,P-COMPOSTA}', 4, 10, false),
  ('MAT3458-2023-P3-Q14', 'MAT3458-2023-P3', 14, 0.71, 'T: R³ → M₂(R) com [T]_BC dada: quando [[10, a],[7, 8]] está na imagem.', '{nucleo-imagem,matriz-tl}', '{P-NUCLEO}', 5, 11, false);

delete from public.fuja_taxonomies where subject_slug = 'algoritmos-ed' and exam = 'p3';
insert into public.fuja_taxonomies (subject_slug, exam, draft, summary) values
  ('algoritmos-ed', 'p3', true, 'Nas P3 de 2023 a 2025, a prova cobre o fim do programa: grafos (buscas, ciclos, ordenação topológica, árvore geradora mínima, Dijkstra), árvores binárias e Huffman. Os tópicos de ordenação, heap, complexidade e programação dinâmica só aparecem nas P3 de 2016 e 2017 e ficam no mapa para mostrar essa mudança.');
insert into public.fuja_topics (subject_slug, exam, slug, name, group_name, position)
select 'algoritmos-ed', 'p3', slug, name, group_name, position from (values
  ('representacao', 'Representação e propriedades de grafos', 'Grafos: fundamentos', 1),
  ('modelagem', 'Modelar um problema como grafo', 'Grafos: fundamentos', 2),
  ('bfs', 'Busca em largura (BFS)', 'Grafos: buscas', 3),
  ('dfs', 'Busca em profundidade (DFS) e cores', 'Grafos: buscas', 4),
  ('ciclo-topologica', 'Ciclos e ordenação topológica', 'Grafos: buscas', 5),
  ('mst', 'Árvore geradora mínima (Prim e Kruskal)', 'Grafos: otimização', 6),
  ('dijkstra', 'Caminho mínimo (Dijkstra)', 'Grafos: otimização', 7),
  ('abb', 'Árvore binária de busca (ABB)', 'Árvores', 8),
  ('percursos', 'Percursos em árvore (pré, simétrica, pós)', 'Árvores', 9),
  ('huffman', 'Código de Huffman', 'Árvores', 10),
  ('pilha-fila', 'Pilhas e filas dentro de algoritmos', 'Estruturas e métodos', 11),
  ('heap', 'Heap e fila de prioridade', 'Estruturas e métodos', 12),
  ('ordenacao', 'Algoritmos de ordenação', 'Estruturas e métodos', 13),
  ('complexidade', 'Complexidade e recorrências', 'Estruturas e métodos', 14),
  ('prog-dinamica', 'Programação dinâmica', 'Estruturas e métodos', 15),
  ('metodos', 'Métodos de projeto (guloso, dividir e conquistar)', 'Estruturas e métodos', 16)
) as t (slug, name, group_name, position);
insert into public.fuja_patterns (subject_slug, exam, code, name, recognize, method, position)
select 'algoritmos-ed', 'p3', code, name, recognize, method, position from (values
  ('P-BFS', 'Simular BFS', 'Pedem pred de um vértice, altura da árvore BFS, distância em saltos ou a ordem em que os vértices ficam pretos.', 'Liste as adjacências na ordem pedida (numérica ou alfabética). Fila: tira o primeiro, descobre os vizinhos BRANCOS (pred = u, dist = dist(u) + 1), pinta u de PRETO. Num dígrafo, siga só o sentido das setas; quem não é descoberto fica com pred = NIL.', 1),
  ('P-DFS', 'Simular DFS com cores', 'Pedem a altura da árvore DFS, a ordem dos pretos ou as cores num instante (por exemplo, no return True).', 'Recursão: pinta u de CINZA, desce no menor vizinho BRANCO, só pinta de PRETO quando acaba a lista. Anote a pilha de recursão: os CINZA no instante pedido são exatamente os que estão nela.', 2),
  ('P-TOPO', 'Ciclos e ordenação topológica', 'Perguntam se uma sequência é ordenação topológica, ou que operação deixa um dígrafo sem ciclo.', 'Liste as arestas u → v. Uma ordem é válida se u vem antes de v em todas. Existe ordenação topológica se e só se não há ciclo: ache os ciclos e veja se a operação quebra todos.', 3),
  ('P-MST', 'Árvore geradora mínima', 'Pedem custo da MST, a ordem de inserção das arestas no conjunto A, a primeira aresta rejeitada ou o peso do que ficou fora.', 'Kruskal: ordene por peso (empate pela ordem pedida) e aceite a aresta se não fechar ciclo, até ter |V| − 1. Prim: extraia sempre a menor chave e grave (menor, menor.adjacente). Confira: o peso é o mesmo pelos dois.', 4),
  ('P-DIJK', 'Rodar Dijkstra', 'Pedem distâncias mínimas, predecessores ou o caminho reconstruído a partir de pred.', 'Tabela com caminho e predecessor de cada vértice. Extraia a menor distância, relaxe os vizinhos (atualize se peso + caminho(menor) for menor). Para o caminho, siga pred do destino até a origem.', 5),
  ('P-ABB', 'Montar uma ABB por inserção', 'Dão uma sequência de chaves e pedem altura, nível, folhas, nós com um filho, ou qual vetor gera certa forma.', 'Insira na ordem: menor à esquerda, maior à direita. Desenhe a árvore inteira antes de responder. Altura em arestas, raiz no nível 0. A ordem simétrica sai sempre crescente.', 6),
  ('P-PERC', 'Percursos de árvore', 'Pedem o k-ésimo elemento de um percurso, ou quais palavras preenchem nós para um percurso ler um texto.', 'Pré: raiz, esquerda, direita. Simétrica: esquerda, raiz, direita. Pós: esquerda, direita, raiz. Escreva a sequência inteira, numere e confira com os nós já preenchidos.', 7),
  ('P-HUFF', 'Árvore de Huffman', 'Dão frequências (ou um texto, ou uma regra) e pedem códigos, número de bits ou a decodificação de uma sequência.', 'Calcule as frequências. Junte sempre as duas menores (empate: a regra do enunciado). Rotule pela convenção dada (1 para a esquerda ou 1 para o mais frequente). Decodifique lendo da esquerda: o código é livre de prefixo.', 8),
  ('P-TRACE', 'Rastrear um pseudocódigo novo', 'Aparece um algoritmo modificado (com pilha, com tmp, com variante de Dijkstra) e perguntam o estado de uma variável.', 'Monte uma tabela com as variáveis e uma linha por iteração. Siga as condições ao pé da letra, inclusive os else e os testes de finalizado. Não assuma que o algoritmo está correto.', 9),
  ('P-LACUNA', 'Completar pseudocódigo', 'O pseudocódigo tem lacunas (cores, True/False, chamadas recursivas) e pedem o que vai em cada uma.', 'Lembre o algoritmo da folha e o papel de cada cor. Teste a versão completada num exemplo mínimo (um triângulo dirigido e um DAG de 3 vértices).', 10),
  ('P-VF', 'Afirmações sobre grafos', 'Lista de afirmações ou V/F sobre propriedades (graus, árvores, Euler, bipartido, completos, alcançabilidade).', 'Para cada "todo" ou "sempre", procure contraexemplo pequeno (K4, triângulo, caminho). Use |E| = |V| − 1 em árvores e soma dos graus = 2|E|. Cuidado com a penalidade por alternativa errada.', 11),
  ('P-MODEL', 'Escolher a modelagem', 'Um problema do mundo real (gasodutos, metrô, arestas paralelas) e pedem custo ou qual modelagem resolve.', 'Traduza o objetivo: menor número de saltos = BFS; menor soma de pesos entre dois pontos = Dijkstra (pesos não negativos); ligar tudo ao menor custo = MST. Descarte DFS para distância e pesos negativos com Dijkstra.', 12)
) as p (code, name, recognize, method, position);
insert into public.fuja_papers (id, subject_slug, exam, year, duration_min, complementary, statement_path, solution_path, position)
select id, 'algoritmos-ed', 'p3', year::smallint, duration_min::smallint, complementary, statement_path, solution_path, position from (values
  ('PCS3110-2025-P3', 2025, 100, false, 'algoritmos-ed/p3/PCS3110-2025-P3_enunciado.pdf', 'algoritmos-ed/p3/PCS3110-2025-P3_resolucao.pdf', 1),
  ('PCS3110-2024-P3', 2024, 100, false, 'algoritmos-ed/p3/PCS3110-2024-P3_enunciado.pdf', 'algoritmos-ed/p3/PCS3110-2024-P3_resolucao.pdf', 2),
  ('PCS3110-2023-P3', 2023, 100, false, 'algoritmos-ed/p3/PCS3110-2023-P3_enunciado.pdf', 'algoritmos-ed/p3/PCS3110-2023-P3_resolucao.pdf', 3)
) as p (id, year, duration_min, complementary, statement_path, solution_path, position);
insert into public.fuja_questions (id, paper_id, number, points, summary, topics, patterns, statement_page, solution_page, voided) values
  ('PCS3110-2025-P3-Q1', 'PCS3110-2025-P3', 1, 1, 'Quatro V ou F: grau em árvore binária, Dijkstra sem pesos, arestas da MST e Huffman sem frequências.', '{representacao,dijkstra,mst,huffman}', '{P-VF}', 1, 1, false),
  ('PCS3110-2025-P3-Q2', 'PCS3110-2025-P3', 2, 1, 'ABB: qual vetor gera a forma desenhada e qual vetor gera a ABB mais alta.', '{abb}', '{P-ABB}', 1, 2, false),
  ('PCS3110-2025-P3-Q3', 'PCS3110-2025-P3', 3, 1, 'Num dígrafo, quais vértices não são alcançáveis a partir de nenhum outro.', '{representacao,bfs}', '{P-VF}', 2, 3, false),
  ('PCS3110-2025-P3-Q4', 'PCS3110-2025-P3', 4, 1, 'Árvore geradora mínima com arestas paralelas: mantendo as menores, as maiores, e o que não muda.', '{mst,modelagem}', '{P-MST}', 2, 4, false),
  ('PCS3110-2025-P3-Q5', 'PCS3110-2025-P3', 5, 1, 'Quais operações num dígrafo com ciclos o deixam com ordenação topológica.', '{ciclo-topologica}', '{P-TOPO}', 3, 5, false),
  ('PCS3110-2025-P3-Q6', 'PCS3110-2025-P3', 6, 1, 'Número máximo de arestas de um grafo simples com 7 vértices sem ciclo.', '{representacao}', '{P-VF}', 4, 6, false),
  ('PCS3110-2025-P3-Q7', 'PCS3110-2025-P3', 7, 1, 'O mesmo grafo com pesos u·v, u + v e (u·v)²: diferenças de caminhos mínimos e de número de arestas.', '{dijkstra}', '{P-DIJK}', 4, 7, false),
  ('PCS3110-2025-P3-Q8', 'PCS3110-2025-P3', 8, 1, 'DFS que detecta ciclo: cores de cada vértice no momento em que o algoritmo devolve True.', '{dfs,ciclo-topologica}', '{P-DFS}', 4, 8, false),
  ('PCS3110-2025-P3-Q9', 'PCS3110-2025-P3', 9, 1, 'Árvore binária cheia com 15 letras: 12º da pré-ordem, 14º da simétrica, penúltimo da pós-ordem.', '{percursos}', '{P-PERC}', 5, 9, false),
  ('PCS3110-2025-P3-Q10', 'PCS3110-2025-P3', 10, 1, 'Huffman com frequências dadas por uma recursão F(i): códigos de três caracteres e decodificação.', '{huffman}', '{P-HUFF}', 6, 10, false),
  ('PCS3110-2024-P3-Q1', 'PCS3110-2024-P3', 1, 1, 'Gasodutos: custo de todas as arestas, da árvore geradora mínima e da árvore BFS a partir de E.', '{mst,bfs,modelagem}', '{P-MODEL}', 1, 1, false),
  ('PCS3110-2024-P3-Q2', 'PCS3110-2024-P3', 2, 1, 'Completar a DFS que detecta ciclo em dígrafo: cores nas lacunas e valores devolvidos.', '{dfs,ciclo-topologica}', '{P-LACUNA}', 2, 2, false),
  ('PCS3110-2024-P3-Q3', 'PCS3110-2024-P3', 3, 1, 'Variante de Dijkstra que empilha as distâncias candidatas não aproveitadas: soma, tamanho da pilha e caminho mínimo.', '{dijkstra,pilha-fila}', '{P-TRACE}', 2, 4, false),
  ('PCS3110-2024-P3-Q4', 'PCS3110-2024-P3', 4, 1, 'Ler um grafo de uma matriz de incidência e julgar ciclos, adjacência, bipartição e graus.', '{representacao}', '{P-VF}', 3, 5, false),
  ('PCS3110-2024-P3-Q5', 'PCS3110-2024-P3', 5, 1, 'BFS a partir de 7 que insere cada vértice terminado numa ABB: ordem simétrica, distância até 2 e vértice mais distante.', '{bfs,abb}', '{P-BFS}', 4, 6, false),
  ('PCS3110-2024-P3-Q6', 'PCS3110-2024-P3', 6, 1, 'Seis afirmações sobre grafos completos, bipartidos, regulares, ciclo de Euler e árvores.', '{representacao}', '{P-VF}', 5, 8, false),
  ('PCS3110-2024-P3-Q7', 'PCS3110-2024-P3', 7, 1, 'ABB com 8 inserções: altura, nível de um elemento, pós-ordem, pré-ordem e folhas.', '{abb,percursos}', '{P-ABB}', 5, 9, false),
  ('PCS3110-2024-P3-Q8', 'PCS3110-2024-P3', 8, 1, 'Kruskal num grafo de 6 vértices: soma das 4 primeiras arestas, primeira rejeitada e peso do que ficou fora.', '{mst}', '{P-MST}', 5, 10, false),
  ('PCS3110-2024-P3-Q9', 'PCS3110-2024-P3', 9, 1, 'Menor número de baldeações no metrô: qual modelagem com grafos resolve.', '{modelagem,bfs,dijkstra}', '{P-MODEL}', 6, 11, false),
  ('PCS3110-2024-P3-Q10', 'PCS3110-2024-P3', 10, 1, 'Huffman com 5 letras em que cada frequência é o dobro da anterior: códigos e decodificação.', '{huffman}', '{P-HUFF}', 7, 13, false),
  ('PCS3110-2023-P3-Q1', 'PCS3110-2023-P3', 1, 1, 'Dijkstra num dígrafo e os predecessores lidos pelo laço que reconstrói o caminho até 6 e até 7.', '{dijkstra,pilha-fila}', '{P-DIJK}', 1, 1, false),
  ('PCS3110-2023-P3-Q2', 'PCS3110-2023-P3', 2, 1, 'DFS no K3,3 em ordem numérica: altura da árvore e ordem em que os vértices ficam pretos.', '{dfs,representacao}', '{P-DFS}', 2, 2, false),
  ('PCS3110-2023-P3-Q3', 'PCS3110-2023-P3', 3, 1, 'Kruskal numa matriz de pesos 5×5 e ciclo de Euler na árvore com arestas duplicadas.', '{mst,representacao}', '{P-MST}', 2, 3, false),
  ('PCS3110-2023-P3-Q4', 'PCS3110-2023-P3', 4, 1, 'Qual sequência não é ordenação topológica de um DAG com 8 vértices.', '{ciclo-topologica}', '{P-TOPO}', 2, 4, false),
  ('PCS3110-2023-P3-Q5', 'PCS3110-2023-P3', 5, 1, 'ABB com 15 inserções: altura, folhas e nós com um filho só.', '{abb}', '{P-ABB}', 3, 5, false),
  ('PCS3110-2023-P3-Q6', 'PCS3110-2023-P3', 6, 1, 'Preencher árvores com as palavras do soneto para que a ordem simétrica e a pós-ordem leiam o texto.', '{percursos}', '{P-PERC}', 3, 6, false),
  ('PCS3110-2023-P3-Q7', 'PCS3110-2023-P3', 7, 1, 'BFS num dígrafo a partir de 0: predecessor de um vértice inalcançável, altura e distância.', '{bfs}', '{P-BFS}', 4, 8, false),
  ('PCS3110-2023-P3-Q8', 'PCS3110-2023-P3', 8, 1, 'Prim a partir de A numa matriz de pesos: ordem de inserção das arestas no conjunto A e custo.', '{mst}', '{P-MST}', 5, 9, false),
  ('PCS3110-2023-P3-Q9', 'PCS3110-2023-P3', 9, 1, 'Huffman de FALA ARARA LOURA com árvore de altura máxima: código de FLOR e tamanho do código de O.', '{huffman}', '{P-HUFF}', 6, 10, false),
  ('PCS3110-2023-P3-Q10', 'PCS3110-2023-P3', 10, 1, 'Rastrear um algoritmo com duas pilhas que devolve a altura de uma árvore binária.', '{pilha-fila,percursos}', '{P-TRACE}', 6, 12, false);

delete from public.fuja_taxonomies where subject_slug = 'calculo-4' and exam = 'p3';
insert into public.fuja_taxonomies (subject_slug, exam, draft, summary) values
  ('calculo-4', 'p3', true, 'A P3 de Cálculo IV é só equações diferenciais ordinárias (itens 12 a 14 do programa): EDOs de 1ª ordem (linear, separável, homogênea, Bernoulli, exata e fator integrante) e EDOs lineares de ordem n (coeficientes constantes, coeficientes a determinar, variação de parâmetros, Euler-Cauchy). Séries de potências e de Fourier ficaram na P2 de 2023 a 2025. O item 15 (EDO por séries de potências) não caiu em nenhuma P3 que temos.');
insert into public.fuja_topics (subject_slug, exam, slug, name, group_name, position)
select 'calculo-4', 'p3', slug, name, group_name, position from (values
  ('linear-1', 'Linear de 1ª ordem (fator e^∫p)', 'EDOs de 1ª ordem', 1),
  ('separavel', 'Separável e logística', 'EDOs de 1ª ordem', 2),
  ('homogenea-1', 'Homogênea y'' = F(y/x)', 'EDOs de 1ª ordem', 3),
  ('bernoulli', 'Bernoulli (v = 1/y)', 'EDOs de 1ª ordem', 4),
  ('exata', 'Equação exata e potencial', 'Exatas e fator integrante', 5),
  ('fator-integrante', 'Fator integrante μ(x) ou μ(y)', 'Exatas e fator integrante', 6),
  ('existencia-unicidade', 'Existência, unicidade e intervalo máximo', 'Teoria e comportamento', 7),
  ('qualitativa', 'Comportamento das soluções (limite, monotonia, extremos)', 'Teoria e comportamento', 8),
  ('modelagem', 'Modelagem (população, queda com atrito)', 'Teoria e comportamento', 9),
  ('teoria-linear', 'Teoria das lineares: base, Wronskiano, ordem mínima', 'Teoria e comportamento', 10),
  ('segunda-ordem-redutivel', '2ª ordem sem y: z = y''', 'EDOs lineares de ordem n', 11),
  ('coef-constantes', 'Coeficientes constantes: raízes e base', 'EDOs lineares de ordem n', 12),
  ('coef-a-determinar', 'Coeficientes a determinar e ressonância', 'EDOs lineares de ordem n', 13),
  ('variacao-parametros', 'Variação de parâmetros', 'EDOs lineares de ordem n', 14),
  ('reducao-ordem', 'Euler-Cauchy e redução de ordem', 'EDOs lineares de ordem n', 15)
) as t (slug, name, group_name, position);
insert into public.fuja_patterns (subject_slug, exam, code, name, recognize, method, position)
select 'calculo-4', 'p3', code, name, recognize, method, position from (values
  ('P-LINEAR1', 'Linear de 1ª ordem', 'y'' + p(x)y = q(x), às vezes disfarçada (y'' = (y + 2)x², x²z'' + xz = 1).', 'Ponha na forma y'' + p y = q, multiplique por μ = e^∫p e integre: (μy)'' = μq. Imponha a condição inicial no fim.', 1),
  ('P-SEPARAVEL', 'Separável ou logística', 'y'' = f(x)·g(y): logística y'' = ky(1 − y/M), xy'' = 2y, y'' = x³(1 − y), ou relação integral que vira EDO ao derivar.', 'Separe dy/g(y) = f(x)dx, integre (frações parciais na logística) e use a condição. Anote as soluções constantes g(y) = 0, que a divisão perde.', 2),
  ('P-HOMOGENEA', 'Homogênea y'' = F(y/x)', 'O lado direito só depende de y/x: y/x + (y/x)², −1 + y/x + (y/x)², y/x + √(y/x).', 'v = y/x, y'' = v + x v''. Sobra x v'' = F(v) − v, separável. Volte para y = v x e ache a constante pela condição.', 3),
  ('P-BERNOULLI', 'Bernoulli', 'y'' + p y = q yⁿ com n = 2 (aparece y²), muitas vezes com a sugestão v = 1/y.', 'v = y^(1−n): para n = 2, v = 1/y e y'' = −v''/v². Multiplique por v² e resolva a linear em v.', 4),
  ('P-EXATA', 'Exata e potencial', 'P dx + Q dy = 0 com constantes A, B a ajustar, ou alternativas do tipo F(x, y) = C.', 'Exata ⇔ P_y = Q_x em todo ponto. Potencial: F = ∫P dx + g(y), depois F_y = Q fixa g. Termos só de x em P (ou só de y em Q) não entram na condição.', 5),
  ('P-FATOR', 'Fator integrante μ(x) ou μ(y)', 'Equação não exata, ou afirmação ''tem fator integrante que depende só de x (ou de y)'', ou um μ(x, y) dado para testar.', '(P_y − Q_x)/Q só de x ⇒ μ = e^∫(P_y − Q_x)/Q dx. (Q_x − P_y)/P só de y ⇒ μ = e^∫(Q_x − P_y)/P dy. μ dado: multiplique e teste exatidão.', 6),
  ('P-INTERVALO', 'Existência, unicidade e intervalo máximo', 'PVI com condição em ponto singular (y(0) com xy'' = 2y) ou pedido do intervalo máximo de definição.', 'Escreva y'' = f(x, y): f e ∂f/∂y contínuas perto do ponto ⇒ existe e é única. O intervalo máximo vai até onde a solução explode ou sai do domínio, sempre contendo o ponto inicial.', 7),
  ('P-RAIZES', 'Coeficientes constantes: raízes', 'Pedem a solução geral, uma base com condições, a EDO a partir das soluções ou a ordem mínima.', 'Polinômio característico: raiz r de multiplicidade m dá e^(rx), x e^(rx), …, x^(m−1) e^(rx); α ± βi dá e^(αx)cos βx e e^(αx)sen βx. Ache raiz inteira entre os divisores do termo independente.', 8),
  ('P-FORMA-YP', 'Forma da solução particular', 'Lado direito do tipo polinômio·e^(ax)·(cos bx ou sen bx); pedem a forma de y_p ou a solução geral.', 'Chute do mesmo tipo e multiplique por x^s, com s = multiplicidade de a + bi como raiz da característica (0 se não for raiz). Substitua para achar os coeficientes.', 9),
  ('P-PVI-LINEAR', 'PVI linear: valor, limite ou extremo', 'PVI de 2ª ordem e afirmações sobre y(x) em um ponto, limite no infinito, mínimo local ou y''''''(0).', 'Para valores em x = 0, use a própria EDO (y''''(0) sai dela; derive para y''''''). Para limites, zere o coeficiente da exponencial que cresce.', 10),
  ('P-VARPAR', 'Variação de parâmetros', 'Lado direito fora da tabela (eˣ/(1 + x²), e^(2x) com coeficientes variáveis) ou alternativas com integrais.', 'Divida pelo coeficiente de y''''. W = y1 y2'' − y1'' y2; u1'' = −y2 g/W, u2'' = y1 g/W; y_p = u1 y1 + u2 y2.', 11),
  ('P-EULER', 'Euler-Cauchy e redução de ordem', 'a x² y'''' + b x y'' + c y = 0 (x > 0), muitas vezes com uma solução y1 dada.', 'Tente y = x^r: a r(r − 1) + b r + c = 0. Se a raiz é dupla, a outra é x^r ln x. Com y1 dado, confira se ele resolve antes de usar.', 12),
  ('P-REDUCAO2', '2ª ordem sem y', 'Só aparecem y'''' e y'' (x y'''' = 3x² + y'', x² y'''' + x y'' = 1).', 'z = y'' vira linear de 1ª ordem em z. Integre de novo para y: aparece uma segunda constante (a solução geral tem duas).', 13),
  ('P-AFIRMACOES', 'Verdadeiro ou falso teórico', 'Afirmações I, II, III sobre raízes, Wronskiano, linearidade ou soluções sem fórmula dada.', 'Teste cada afirmação com um contraexemplo simples (λ(λ² + 1), λ²(λ + 1)) ou com a definição (linear = y e y'' na 1ª potência; homogênea = sem termo só de x).', 14)
) as p (code, name, recognize, method, position);
insert into public.fuja_papers (id, subject_slug, exam, year, duration_min, complementary, statement_path, solution_path, position)
select id, 'calculo-4', 'p3', year::smallint, duration_min::smallint, complementary, statement_path, solution_path, position from (values
  ('MAT2456-2025-P3', 2025, null, false, 'calculo-4/p3/MAT2456-2025-P3_enunciado.pdf', 'calculo-4/p3/MAT2456-2025-P3_resolucao.pdf', 1),
  ('MAT2456-2024-P3', 2024, null, false, 'calculo-4/p3/MAT2456-2024-P3_enunciado.pdf', 'calculo-4/p3/MAT2456-2024-P3_resolucao.pdf', 2),
  ('MAT2456-2023-P3', 2023, 120, false, 'calculo-4/p3/MAT2456-2023-P3_enunciado.pdf', 'calculo-4/p3/MAT2456-2023-P3_resolucao.pdf', 3)
) as p (id, year, duration_min, complementary, statement_path, solution_path, position);
insert into public.fuja_questions (id, paper_id, number, points, summary, topics, patterns, statement_page, solution_page, voided) values
  ('MAT2456-2025-P3-Q1', 'MAT2456-2025-P3', 1, null, 'y'''''' − 3y'''' + 3y'' − y = 0: raiz 1 tripla.', '{coef-constantes}', '{P-RAIZES}', 1, 1, false),
  ('MAT2456-2025-P3-Q3', 'MAT2456-2025-P3', 3, null, '(2xy e^(x²y) + y)dx + (Ax² e^(x²y) + x + By)dy = 0 exata: A = 1, B livre.', '{exata}', '{P-EXATA}', 1, 1, false),
  ('MAT2456-2025-P3-Q4', 'MAT2456-2025-P3', 4, null, 'y'' = (y + 2)x², y(0) = 1: linear? y(1) e limite.', '{linear-1,separavel}', '{P-SEPARAVEL}', 1, 2, false),
  ('MAT2456-2025-P3-Q5', 'MAT2456-2025-P3', 5, null, 'y'''' + 9y = sen 3x: ressonância, y_p = x(A cos 3x + B sen 3x).', '{coef-a-determinar}', '{P-FORMA-YP}', 2, 3, false),
  ('MAT2456-2025-P3-Q6', 'MAT2456-2025-P3', 6, null, 'y'' = x³(1 − y): soluções constantes, monotonia e limitação.', '{separavel,qualitativa}', '{P-SEPARAVEL}', 2, 4, false),
  ('MAT2456-2025-P3-Q8', 'MAT2456-2025-P3', 8, null, 'Solução constante e outra limitada: o que se sabe das raízes.', '{teoria-linear,coef-constantes}', '{P-AFIRMACOES,P-RAIZES}', 2, 5, false),
  ('MAT2456-2025-P3-Q9', 'MAT2456-2025-P3', 9, null, 'x⁴ e x² resolvem uma EDO de coeficientes constantes: ordem mínima 5.', '{teoria-linear,coef-constantes}', '{P-RAIZES}', 2, 6, false),
  ('MAT2456-2025-P3-Q10', 'MAT2456-2025-P3', 10, null, 'μ(x) para (y sen x − cos x)dx + dy, teste de μ = xy² e exatidão.', '{fator-integrante,exata}', '{P-FATOR}', 3, 6, true),
  ('MAT2456-2025-P3-Q12', 'MAT2456-2025-P3', 12, null, 'y'' = y/x + √(y/x), y(1) = 1: y(e).', '{homogenea-1}', '{P-HOMOGENEA}', 3, 7, false),
  ('MAT2456-2024-P3-Q1', 'MAT2456-2024-P3', 1, null, '2x²y'''' + 3xy'' − y = 0 com y1 = 1/x: y2(4).', '{reducao-ordem}', '{P-EULER}', 1, 1, false),
  ('MAT2456-2024-P3-Q2', 'MAT2456-2024-P3', 2, null, '(xy − 2x²)dx + (x² + 2x cos 2y)dy = 0: μ = 1/x e potencial.', '{fator-integrante,exata}', '{P-FATOR}', 1, 2, false),
  ('MAT2456-2024-P3-Q3', 'MAT2456-2024-P3', 3, null, 'y⁽⁴⁾ + 2y'''''' + 2y'''' + 2y'' + y = x³: raízes e forma de y_p.', '{coef-constantes,coef-a-determinar}', '{P-RAIZES}', 1, 2, false),
  ('MAT2456-2024-P3-Q4', 'MAT2456-2024-P3', 4, null, '(y e^(2xy) + Ax)dx + Bx e^(2xy)dy = 0 exata: A e B.', '{exata}', '{P-EXATA}', 2, 3, false),
  ('MAT2456-2024-P3-Q5', 'MAT2456-2024-P3', 5, null, 'y'' = y/x + (y/x)², y(1) = 1: intervalo máximo ]0, e[.', '{homogenea-1,existencia-unicidade}', '{P-HOMOGENEA}', 2, 4, false),
  ('MAT2456-2024-P3-Q6', 'MAT2456-2024-P3', 6, null, 'y'''''' + 6y'''' + 13y'' + 20y = 0: solução geral (raízes −4 e −1 ± 2i).', '{coef-constantes}', '{P-RAIZES}', 2, 5, false),
  ('MAT2456-2024-P3-Q7', 'MAT2456-2024-P3', 7, null, 'Logística y'' = 3y(1 − y/2), y(0) = 1: linearidade, y(1/3) e limite.', '{separavel,qualitativa}', '{P-SEPARAVEL}', 2, 5, false),
  ('MAT2456-2024-P3-Q8', 'MAT2456-2024-P3', 8, null, '4xy'' + y = −xy² com v = 1/y: equação linear em v.', '{bernoulli,fator-integrante,linear-1}', '{P-BERNOULLI}', 3, 6, false),
  ('MAT2456-2024-P3-Q9', 'MAT2456-2024-P3', 9, null, 'ay'''''' − y'''' − by'' + y = 0 com base eˣ, xeˣ, e⁻ˣ: a e b.', '{coef-constantes,teoria-linear}', '{P-RAIZES}', 3, 7, false),
  ('MAT2456-2024-P3-Q10', 'MAT2456-2024-P3', 10, null, '4y'''' − y = 0, y(0) = 2, y''(0) = β: β para φ → 0.', '{coef-constantes,qualitativa}', '{P-PVI-LINEAR}', 3, 8, false),
  ('MAT2456-2024-P3-Q11', 'MAT2456-2024-P3', 11, null, 'y'''' − 3y'' − 4y = 2e⁻ˣ: solução geral com ressonância.', '{coef-a-determinar,coef-constantes}', '{P-FORMA-YP}', 3, 8, false),
  ('MAT2456-2024-P3-Q12', 'MAT2456-2024-P3', 12, null, 'x²y'''' − 2xy'' + 2y = e^(2x), base {x, x²}: y_p por variação de parâmetros.', '{variacao-parametros,reducao-ordem}', '{P-VARPAR}', 4, 9, false),
  ('MAT2456-2023-P3-Q1', 'MAT2456-2023-P3', 1, null, 'y'''' − 4y'' + 4y = e^(2x): forma de y_p (raiz dupla 2).', '{coef-a-determinar,coef-constantes}', '{P-FORMA-YP}', 1, 1, false),
  ('MAT2456-2023-P3-Q2', 'MAT2456-2023-P3', 2, null, 'x²y'''' + xy'' = 1: z = y'', fator integrante 1/x, y'' = (C + ln x)/x.', '{segunda-ordem-redutivel,linear-1,fator-integrante}', '{P-REDUCAO2}', 1, 2, false),
  ('MAT2456-2023-P3-Q3', 'MAT2456-2023-P3', 3, null, 'PVI y'''' − 4y'' + 3y = 2e^(3x), y(0) = y''(0) = 0: mínimo em 0 e y''''''(0).', '{coef-constantes,qualitativa}', '{P-PVI-LINEAR}', 1, 2, false),
  ('MAT2456-2023-P3-Q4', 'MAT2456-2023-P3', 4, null, 'xy'' = 2y, y(a) = b: unicidade em x > 0 e o ponto singular x = 0.', '{separavel,existencia-unicidade}', '{P-INTERVALO}', 2, 3, false),
  ('MAT2456-2023-P3-Q5', 'MAT2456-2023-P3', 5, null, 'y'' + y = 1 − x, y(0) = A: A para que y''(ln 4) = −1.', '{linear-1}', '{P-LINEAR1}', 2, 4, false),
  ('MAT2456-2023-P3-Q6', 'MAT2456-2023-P3', 6, null, '9y'''' + 12y'' + 4y = 0: base com condições iniciais, produto y1·y2.', '{coef-constantes}', '{P-RAIZES}', 2, 5, false),
  ('MAT2456-2023-P3-Q7', 'MAT2456-2023-P3', 7, null, 'Bernoulli y'' = ry − ky²: relação entre r e k para y → 1.', '{bernoulli,qualitativa}', '{P-BERNOULLI}', 3, 6, false),
  ('MAT2456-2023-P3-Q8', 'MAT2456-2023-P3', 8, null, 'Curva com y'' = −1 + y/x + (y/x)² por (1, 2): qual ponto em x = 3.', '{homogenea-1}', '{P-HOMOGENEA}', 3, 6, false),
  ('MAT2456-2023-P3-Q9', 'MAT2456-2023-P3', 9, null, 'f² = 16 + ∫₀ˣ (f² + f''²): derivar dá f'' = f e f(0) = ±4.', '{separavel}', '{P-SEPARAVEL}', 3, 7, false),
  ('MAT2456-2023-P3-Q10', 'MAT2456-2023-P3', 10, null, 'xy'''' = 3x² + y'': y_p = x³ e solução geral da homogênea C x² + D.', '{segunda-ordem-redutivel,coef-a-determinar,teoria-linear}', '{P-REDUCAO2}', 3, 8, false),
  ('MAT2456-2023-P3-Q11', 'MAT2456-2023-P3', 11, null, 'Três testes de fator integrante: 1/(xy³), μ(y) e μ(x).', '{fator-integrante,exata}', '{P-FATOR}', 4, 9, false),
  ('MAT2456-2023-P3-Q12', 'MAT2456-2023-P3', 12, null, 'xf'' = 2f, f(1) = 1/16: f(2).', '{separavel}', '{P-SEPARAVEL}', 4, 9, false);

delete from public.fuja_taxonomies where subject_slug = 'circuitos-2' and exam = 'p3';
insert into public.fuja_taxonomies (subject_slug, exam, draft, summary) values
  ('circuitos-2', 'p3', true, 'A P3 de Circuitos Elétricos II cobre o fim do programa: potência em regime senoidal, acoplamento magnético, quadripolos e Bode. As P3 de 2023 e 2024 misturam 2 discursivas e testes de folha óptica; a de 2025 tem só 2 discursivas no arquivo. Os tópicos separam potência, transformador ideal e perfeito, cada família de parâmetros de quadripolo e as três formas de cobrar Bode.');
insert into public.fuja_topics (subject_slug, exam, slug, name, group_name, position)
select 'circuitos-2', 'p3', slug, name, group_name, position from (values
  ('potencia-complexa', 'Potência complexa, ativa e reativa', 'Potência em RPS', 1),
  ('fator-potencia', 'Fator de potência e correção com capacitor', 'Potência em RPS', 2),
  ('max-transferencia', 'Máxima transferência de potência', 'Potência em RPS', 3),
  ('analise-rps', 'Fasores: malhas, nós e divisores em RPS', 'Potência em RPS', 4),
  ('mutua', 'Indutância mútua: pontos, k e equações', 'Acoplamento magnético', 5),
  ('trafo-perfeito', 'Transformador perfeito (k = 1)', 'Acoplamento magnético', 6),
  ('trafo-ideal', 'Transformador ideal e impedância refletida', 'Acoplamento magnético', 7),
  ('param-zy', 'Parâmetros Z e Y', 'Quadripolos', 8),
  ('param-hibridos', 'Parâmetros híbridos H e G', 'Quadripolos', 9),
  ('param-transmissao', 'Matriz de transmissão T', 'Quadripolos', 10),
  ('quadripolo-terminado', 'Quadripolo com gerador e carga (Ze, Thévenin)', 'Quadripolos', 11),
  ('bode-modulo', 'Bode assintótico de módulo: ler e esboçar', 'Resposta em frequência', 12),
  ('bode-identificar', 'Função de rede a partir do Bode', 'Resposta em frequência', 13),
  ('bode-fase', 'Bode de fase', 'Resposta em frequência', 14),
  ('funcao-rede', 'Funções de rede e Thévenin no domínio s', 'Resposta em frequência', 15),
  ('estabilidade', 'Frequências próprias e estabilidade', 'Resposta em frequência', 16)
) as t (slug, name, group_name, position);
insert into public.fuja_patterns (subject_slug, exam, code, name, recognize, method, position)
select 'circuitos-2', 'p3', code, name, recognize, method, position from (values
  ('P-FP-CAP', 'Corrigir o fator de potência com capacitor', 'Dão P e fp de uma carga (ou V e I) e pedem o capacitor que leva o fp a 0,8, 0,95 ou 0,98.', 'Q = P·tg φ antes e Q'' = P·tg φ'' depois (P não muda). Qc = Q'' − Q < 0. C = −Qc/(ω|V|²), com a tensão que o capacitor de fato vê (cuidado com instalação a três fios: 200 V, não 100 V).', 1),
  ('P-TABELA-POT', 'Tabela de fasores e potências', 'Circuito em RPS com um dado de potência (P num resistor, P na carga) e uma tabela de I, V e S por ramo.', 'Do dado para trás: |I| = √(P/R), escolha a fase de referência, V = Z·I, S = V·I* em cada ramo, some as correntes e as potências. Feche com a conservação: S total = V_fonte·I*.', 2),
  ('P-MAXPOT', 'Máxima transferência de potência', 'Pedem a carga Z (ou R e L em série) que recebe a máxima potência.', 'Inative as fontes independentes (tensão vira curto, corrente vira aberto), calcule Zth vista pela carga e use Z = Zth*. Reatância X vira L = X/ω ou C = 1/(ω|X|).', 3),
  ('P-MALHA-MUTUA', 'Malhas com indutância mútua', 'Bobinas acopladas com pontos dentro de um circuito; pedem as equações de malha ou a impedância de entrada.', 'Em cada bobina: v = jωL·i_própria ± jωM·i_outra, com + se as duas correntes entram (ou saem) pelos pontos e − se uma entra e a outra sai. Confira |M| ≤ √(L₁L₂).', 4),
  ('P-TRAFO-REFLETE', 'Trafo ideal: relações e impedância refletida', 'Transformador ideal com relação n₁:n₂ (ou r = V₁/V₂) e uma carga ou fonte do outro lado.', 'V₁ = r·V₂ e I₁ = −I₂/r (correntes entrando pelos pontos). Impedância vista do lado 1: Z₁ = r²·Z₂. Potência passa inteira, sem perda.', 5),
  ('P-TRAFO-K1', 'Transformador perfeito (k = 1)', 'Indutâncias L₁, L₂ e k = 1; pedem M, a matriz Z ou L, a relação r e a impedância de entrada com carga.', 'M = √(L₁L₂), Z = s·[L₁ M; M L₂], r = √(L₁/L₂) para qualquer carga. Não é ideal: T = [r 0; 1/(sM) 1/r]. Para Ze, resolva as malhas ou use Ze = sL₁ − (sM)²/(sL₂ + Z_carga) (somando o que houver em série no primário).', 6),
  ('P-PARAM-DEF', 'Parâmetro de quadripolo pela definição', 'Dão um circuito (resistores, fonte controlada, AO) e pedem z, y, h, g ou A, B, C, D.', 'Escreva a definição (ex.: B = V₁/(−I₂) com V₂ = 0), imponha a condição na porta (abrir = corrente nula, curto = tensão nula) e resolva o circuito que sobra. Rede passiva: z₁₂ = z₂₁ e det T = 1.', 7),
  ('P-QUAD-TERMINADO', 'Quadripolo com gerador e carga', 'Dão a matriz (T, H, Z) e a carga ou o gerador; pedem Ze, a corrente de saída ou a carga de máxima potência.', 'Ze = (A·ZL + B)/(C·ZL + D). Impedância de saída: inative o gerador (fonte de tensão = curto na porta 1) e calcule V₂/I₂; com H, Z₀ = h₁₁/det H. Depois ZL = Z₀*.', 8),
  ('P-BODE-LER', 'Ler um valor do Bode assintótico', 'Dão F(s) e pedem o valor em dB numa frequência, ou onde a assíntota cruza um nível.', 'Cada (s + a) vale a para ω < a e ω para ω > a; s vale ω. Escreva o trecho da assíntota como K·ωⁿ e aplique 20 log. −6 dB = fator 1/2, −20 dB = 1/10.', 9),
  ('P-BODE-IDENT', 'Função de rede a partir do gráfico de Bode', 'Dão o diagrama assintótico (módulo ou fase) e pedem a F(s) entre as alternativas.', 'Inclinações dão polos e zeros (±20 dB/dec simples, ±40 duplos ou complexos); a primeira inclinação dá o polo ou zero na origem. Use um ponto marcado para achar K e descarte as alternativas pelo valor nesse ponto.', 10),
  ('P-FUNCAO-S', 'Função de rede ou Thévenin em s', 'Pedem V₂(s)/E(s), a tensão de Thévenin transformada ou a corrente de curto em Laplace (c.i.n.).', 'Impedâncias sL e 1/(sC); divisor de tensão ou malhas. Excitação degrau: multiplique por 1/s. Confira com valor inicial (s → ∞) e final (s → 0).', 11),
  ('P-ESTAB', 'Frequências próprias e estabilidade', 'Pedem o valor de um parâmetro (μ, α) para estabilidade ou para uma única frequência própria.', 'Frequências próprias = raízes do determinante da matriz de análise. Estável: todas com parte real negativa. Só caiu na prova sem data (PSI2212).', 12)
) as p (code, name, recognize, method, position);
insert into public.fuja_papers (id, subject_slug, exam, year, duration_min, complementary, statement_path, solution_path, position)
select id, 'circuitos-2', 'p3', year::smallint, duration_min::smallint, complementary, statement_path, solution_path, position from (values
  ('PSI3213-2025-P3', 2025, null, false, 'circuitos-2/p3/PSI3213-2025-P3_enunciado.pdf', 'circuitos-2/p3/PSI3213-2025-P3_resolucao.pdf', 1),
  ('PSI3213-2024-P3', 2024, null, false, 'circuitos-2/p3/PSI3213-2024-P3_enunciado.pdf', 'circuitos-2/p3/PSI3213-2024-P3_resolucao.pdf', 2),
  ('PSI3213-2023-P3', 2023, null, false, 'circuitos-2/p3/PSI3213-2023-P3_enunciado.pdf', 'circuitos-2/p3/PSI3213-2023-P3_resolucao.pdf', 3)
) as p (id, year, duration_min, complementary, statement_path, solution_path, position);
insert into public.fuja_questions (id, paper_id, number, points, summary, topics, patterns, statement_page, solution_page, voided) values
  ('PSI3213-2025-P3-Q1', 'PSI3213-2025-P3', 1, 5, 'Trafo com k = 1 (4 H e 1 H): matriz L, matriz Z(s), r; Ze(s) com R = 1 Ω e C = 1 F; fp em ω = 1/2.', '{trafo-perfeito,mutua,funcao-rede,potencia-complexa}', '{P-TRAFO-K1,P-FUNCAO-S}', 1, 1, false),
  ('PSI3213-2025-P3-Q2', 'PSI3213-2025-P3', 2, 5, 'Ze de um quadripolo T = [2 0; 0 1/2] com capacitor de 1 F; matriz T de um circuito com fonte controlada gm·V.', '{param-transmissao,quadripolo-terminado}', '{P-PARAM-DEF,P-QUAD-TERMINADO}', 2, 3, false),
  ('PSI3213-2024-P3-Q1', 'PSI3213-2024-P3', 1, 3, 'Mútua realizável (|M| ≤ √(L₁L₂)), coeficientes da análise de malhas com mútua em RPS e sistema 2×2 por Cramer.', '{mutua,analise-rps}', '{P-MALHA-MUTUA}', 1, 1, false),
  ('PSI3213-2024-P3-Q2', 'PSI3213-2024-P3', 2, 3, 'Tabela de fasores e potências por ramo a partir de P = 240 W em R₂; fase de I₂ com o gerador na referência.', '{potencia-complexa,analise-rps}', '{P-TABELA-POT}', 2, 2, false),
  ('PSI3213-2024-P3-Q3', 'PSI3213-2024-P3', 3, null, 'Teste 1: tensão de Thévenin em Laplace (degrau, divisor R–L).', '{funcao-rede}', '{P-FUNCAO-S}', 2, 4, false),
  ('PSI3213-2024-P3-Q4', 'PSI3213-2024-P3', 4, null, 'Teste 2: função de rede V₂/Es de bobinas acopladas com o secundário em aberto.', '{funcao-rede,mutua}', '{P-FUNCAO-S}', 3, 5, false),
  ('PSI3213-2024-P3-Q5', 'PSI3213-2024-P3', 5, null, 'Teste 3: tensão no primário de um trafo ideal 1:2 com fonte de corrente no primário e fonte de tensão no secundário.', '{trafo-ideal}', '{P-TRAFO-REFLETE}', 3, 6, false),
  ('PSI3213-2024-P3-Q6', 'PSI3213-2024-P3', 6, null, 'Teste 4: |S| fornecida a uma carga 5 + j10 Ω que recebe 100 W através de um trafo ideal 10:1.', '{trafo-ideal,potencia-complexa}', '{P-TABELA-POT,P-TRAFO-REFLETE}', 4, 7, false),
  ('PSI3213-2024-P3-Q7', 'PSI3213-2024-P3', 7, null, 'Teste 5: valor do Bode assintótico de 6(s+2)/((s+1)(s+3)) em ω = 2.', '{bode-modulo}', '{P-BODE-LER}', 4, 8, false),
  ('PSI3213-2024-P3-Q8', 'PSI3213-2024-P3', 8, null, 'Teste 6: frequências em que o Bode assintótico de (1/16)s(s+8)²/(s+2)² vale −6 dB.', '{bode-modulo}', '{P-BODE-LER}', 4, 9, false),
  ('PSI3213-2023-P3-Q1', 'PSI3213-2023-P3', 1, null, 'Instalação a três fios (2 × 100 V): capacitor que leva o fp de 0,6 a 0,8, sua corrente e o novo C ligado por trafo ideal 1:5.', '{fator-potencia,potencia-complexa,trafo-ideal}', '{P-FP-CAP,P-TRAFO-REFLETE}', 1, 1, false),
  ('PSI3213-2023-P3-Q2', 'PSI3213-2023-P3', 2, null, 'Trafo com k = 1 (16 H e 4 H) e carga de 1 Ω: matriz Z, r, Z₁(s), matriz T; depois o trafo ideal r = 2.', '{trafo-perfeito,param-zy,param-transmissao,quadripolo-terminado}', '{P-TRAFO-K1,P-PARAM-DEF,P-QUAD-TERMINADO}', 1, 2, false),
  ('PSI3213-2023-P3-Q3', 'PSI3213-2023-P3', 3, null, 'Teste 1: impedância 8 + j4 refletida por um trafo ideal com r = √2.', '{trafo-ideal}', '{P-TRAFO-REFLETE}', 2, 4, false),
  ('PSI3213-2023-P3-Q4', 'PSI3213-2023-P3', 4, null, 'Teste 2: z₁₁ e z₁₂ de um L de resistores (9 Ω em série, 8 Ω em derivação).', '{param-zy}', '{P-PARAM-DEF}', 2, 5, false),
  ('PSI3213-2023-P3-Q5', 'PSI3213-2023-P3', 5, null, 'Teste 3: potência complexa no capacitor de um LC paralelo alimentado por fonte de corrente.', '{potencia-complexa,analise-rps}', '{P-TABELA-POT}', 3, 6, false),
  ('PSI3213-2023-P3-Q6', 'PSI3213-2023-P3', 6, null, 'Teste 4: identificar H(s) a partir do Bode assintótico de módulo (−20, −60 e −40 dB/dec).', '{bode-identificar,bode-modulo}', '{P-BODE-IDENT}', 3, 6, false),
  ('PSI3213-2023-P3-Q7', 'PSI3213-2023-P3', 7, null, 'Teste 5: carga série RL para máxima transferência de potência (ω = 10 rad/s).', '{max-transferencia,analise-rps}', '{P-MAXPOT}', 4, 7, false),
  ('PSI3213-2023-P3-Q8', 'PSI3213-2023-P3', 8, null, 'Teste 6: onde a última assíntota de Bode de 10s(s+3)/((s+2)(s+4)(s+5)) cruza 0 dB.', '{bode-modulo}', '{P-BODE-LER}', 4, 8, false),
  ('PSI3213-2023-P3-Q9', 'PSI3213-2023-P3', 9, null, 'Teste 7: carga de máxima transferência na saída de um quadripolo dado pela matriz híbrida H.', '{param-hibridos,max-transferencia,quadripolo-terminado}', '{P-QUAD-TERMINADO,P-MAXPOT}', 4, 9, false),
  ('PSI3213-2023-P3-Q10', 'PSI3213-2023-P3', 10, null, 'Teste 8: capacitor que corrige para 0,98 o fp de um quadripolo de cargas (220 V, I₁ = 10 − j10 A).', '{fator-potencia,potencia-complexa}', '{P-FP-CAP}', 5, 10, false);

delete from public.fuja_taxonomies where subject_slug = 'eletromagnetismo' and exam = 'p3';
insert into public.fuja_taxonomies (subject_slug, exam, draft, summary) values
  ('eletromagnetismo', 'p3', true, 'A P3 de Eletromagnetismo cobre a parte magnética do fim do programa. As provas de 2023 a 2025 têm sempre um circuito magnético com indutâncias, quase sempre ímã ou histerese, e uma questão de campo (Biot-Savart, solenoide ou Poynting). Os tópicos separam circuitos, materiais e forças para o mapa de calor diferenciar; indução e eletrostática ficam para o histórico.');
insert into public.fuja_topics (subject_slug, exam, slug, name, group_name, position)
select 'eletromagnetismo', 'p3', slug, name, group_name, position from (values
  ('biot-savart', 'Biot-Savart: arcos, espiras e solenoide', 'Magnetostática', 1),
  ('ampere-simetria', 'Lei de Ampère com simetria (fio, coaxial, toroide)', 'Magnetostática', 2),
  ('relutancia', 'Relutância e circuito magnético análogo', 'Circuitos magnéticos', 3),
  ('entreferro', 'Entreferros: B, H e fmm no núcleo', 'Circuitos magnéticos', 4),
  ('material-nao-linear', 'Material não linear (curva B-H dada)', 'Circuitos magnéticos', 5),
  ('indutancia-propria', 'Indutância própria', 'Circuitos magnéticos', 6),
  ('indutancia-mutua', 'Indutância mútua e seu sinal', 'Circuitos magnéticos', 7),
  ('ima-permanente', 'Ímã permanente e reta de desmagnetização', 'Materiais magnéticos', 8),
  ('histerese', 'Histerese: pontos de operação e perdas', 'Materiais magnéticos', 9),
  ('energia-magnetica', 'Energia magnética (∫H dB, ½LI², B²/2μ)', 'Energia e forças', 10),
  ('forca-entreferro', 'Força no entreferro e trabalho virtual', 'Energia e forças', 11),
  ('forca-lorentz', 'Força em condutores (I dl × B) e entre circuitos', 'Energia e forças', 12),
  ('inducao', 'Indução: Faraday e fem de movimento', 'Eletrodinâmica', 13),
  ('conducao-joule', 'Corrente de condução e efeito Joule', 'Eletrodinâmica', 14),
  ('poynting', 'Vetor de Poynting e balanço de energia', 'Eletrodinâmica', 15),
  ('eletrostatica', 'Energia e força eletrostática', 'Eletrodinâmica', 16)
) as t (slug, name, group_name, position);
insert into public.fuja_patterns (subject_slug, exam, code, name, recognize, method, position)
select 'eletromagnetismo', 'p3', code, name, recognize, method, position from (values
  ('P-CIRCMAG', 'Resolver circuito magnético', 'Núcleo com pernas, entreferros e bobinas; pedem relutâncias, fluxo num ramo, B ou H num ponto, ou a corrente para um fluxo dado.', 'Desenhe o análogo elétrico: fmm = NI como fonte, cada trecho uma relutância ℛ = l/(μS), entreferro ℛ = e/(μ₀S). Use simetria (meia janela com metade do fluxo). Resolva como resistores: ψ = 𝓕/ℛ_eq, divisor de fluxo nos paralelos, quedas ℛψ. B = ψ/S, H = B/μ.', 1),
  ('P-INDUT', 'Indutâncias própria e mútua com sinal', 'Pedem L₁, M₁₂, M₂₁ ou M₁₃ “com sinal”, ou qual mútua é positiva.', 'Alimente só a bobina j com Iⱼ. L = Nψ/I; M_ij = Nᵢψᵢ/Iⱼ com o fluxo que passa na perna da bobina i. Sinal: regra da mão direita em cada bobina; se o fluxo de j entra em i no sentido positivo de i, M > 0. Com μ → ∞, L = N²/ℛ_eq.', 2),
  ('P-IMA', 'Ímã permanente com entreferro', 'Núcleo com ímã e entreferro, curva B-H do ímã em reta no 2º quadrante; pedem sentido de H no ímã, Bₑ ou a corrente para reforçar/anular.', 'Escreva a reta: B = Bᵣ(1 + H/|Hc|), isto é, H = |Hc|(B/Bᵣ − 1). Ampère: Hᵢlᵢ + Hₑe (+ H_f l_f) = NI (0 sem bobina). Sem dispersão, Bᵢ = Bₑ. Resolva a equação linear em B. H no ímã é contrário a B.', 3),
  ('P-HIST', 'Histerese: corrente e energia', 'Curva ou ciclo de histerese com pontos numerados; pedem I num ponto, energia entre pontos, energia por ciclo ou potência.', 'I = Hl/N. Energia por volume: w = ∫H dB, trapézios com o sinal de dB (B caindo devolve energia). Ciclo: área. Multiplique pelo volume do núcleo. Potência = f × energia por ciclo.', 4),
  ('P-FORCA-ENTREF', 'Força no entreferro', 'Pedem a força entre as faces de um entreferro, ou Wₘ(x) e a força sobre uma peça móvel.', 'F = B²S/(2μ₀) por face (atração). Ou escreva Wₘ(x) a fluxo constante e derive: F = −∂Wₘ/∂x|ψ (ou +∂Wₘ/∂x|I). Some as faces de todos os entreferros.', 5),
  ('P-NAOLINEAR', 'Núcleo com material não linear', 'A curva do ferro é dada por fórmula (B = H/(H + c), B = aH/(b + H)) ou gráfico; pedem a corrente para um B dado.', 'Do B pedido, tire H no ferro pela curva (inverta a fórmula). Some Hₖlₖ de cada trecho (ferro, entreferro B/μ₀, ímã) e iguale a NI. Não use relutância constante.', 6),
  ('P-BIOT', 'Biot-Savart por superposição', 'Arcos, espiras ou trechos retos de corrente; pedem H num ponto do eixo com módulo, direção e sentido.', 'dH = I dl × R̂/(4πR²). No eixo de um arco: dl = a dφ φ̂, separe parte em ẑ e parte radial. Integre r̂ em φ (dá x̂ e ŷ). Some arcos por simetria e confira com a regra da mão direita.', 7),
  ('P-FORCA-MUTUA', 'Força entre circuitos pela mútua', 'Duas bobinas com correntes fixas; pedem a força sobre uma delas sabendo como o campo (ou M) varia com a posição.', 'Wₘ = ½L₁i₁² + ½L₂i₂² + M i₁i₂; com correntes constantes, F = i₁i₂ ∂M/∂z ≈ i₁i₂ ΔM/Δz. M = N₂μ₀H₁πr²/i₁. Para B radial: F = −N·2πr·i·Bᵣ.', 8),
  ('P-POYNTING', 'Joule e Poynting em condutor', 'Campo E dado entre condutores com material de condutividade σ; pedem J, potência dissipada, corrente, H e o vetor de Poynting.', 'J = σE. P = ∫J²/σ dv (com r dr dφ dz). I = ∫J·ds. H pela lei de Ampère. N = E × H; o fluxo de N que entra no volume é igual à potência Joule.', 9),
  ('P-FEM-MOV', 'Espira e fio: força e fem de movimento', 'Espira retangular perto de fio longo; pedem B do fio, força na espira, mútua ou tensão induzida com a espira em movimento.', 'B = μ₀I/(2πr). Força: F = I L B só nos lados paralelos ao fio (os outros se cancelam). M = μ₀a/(2π)·ln((x + b)/x). fem = −dΨ/dt = ∫(u × B)·dl; movimento paralelo ao fio não induz nada.', 10),
  ('P-ELETROST', 'Força eletrostática por energia', 'Capacitor com peça móvel (dielétrico, êmbolo); pedem C(x) e a força.', 'C(x) por associação de capacitores. F = ½V² dC/dx (tensão constante) = −∂W/∂x a carga constante.', 11)
) as p (code, name, recognize, method, position);
insert into public.fuja_papers (id, subject_slug, exam, year, duration_min, complementary, statement_path, solution_path, position)
select id, 'eletromagnetismo', 'p3', year::smallint, duration_min::smallint, complementary, statement_path, solution_path, position from (values
  ('PTC3213-2025-P3', 2025, 120, false, 'eletromagnetismo/p3/PTC3213-2025-P3_enunciado.pdf', 'eletromagnetismo/p3/PTC3213-2025-P3_resolucao.pdf', 1),
  ('PTC3213-2024-P3', 2024, 100, false, 'eletromagnetismo/p3/PTC3213-2024-P3_enunciado.pdf', 'eletromagnetismo/p3/PTC3213-2024-P3_resolucao.pdf', 2),
  ('PTC3213-2023-P3', 2023, 120, false, 'eletromagnetismo/p3/PTC3213-2023-P3_enunciado.pdf', 'eletromagnetismo/p3/PTC3213-2023-P3_resolucao.pdf', 3)
) as p (id, year, duration_min, complementary, statement_path, solution_path, position);
insert into public.fuja_questions (id, paper_id, number, points, summary, topics, patterns, statement_page, solution_page, voided) values
  ('PTC3213-2025-P3-Q1', 'PTC3213-2025-P3', 1, 3, 'Bobina de gradiente de ressonância magnética: Biot-Savart em arcos, sobra o x̂ e o ẑ se cancela; campo total no eixo.', '{biot-savart}', '{P-BIOT}', 1, 1, false),
  ('PTC3213-2025-P3-Q2', 'PTC3213-2025-P3', 2, 3.5, 'Toroide com histerese: I, fmm e Ψ nos pontos de operação, energia num caminho aberto e entreferro operando no 2º quadrante.', '{histerese,energia-magnetica,ima-permanente,ampere-simetria}', '{P-HIST,P-IMA}', 2, 3, false),
  ('PTC3213-2025-P3-Q3', 'PTC3213-2025-P3', 3, 3.5, 'Núcleo E com três entreferros e três bobinas: I₁ para 1,5 mWb, L₁ e mútuas com sinal, Wₘ(x), força no bloco e correntes para energia nula.', '{relutancia,entreferro,indutancia-propria,indutancia-mutua,energia-magnetica,forca-entreferro}', '{P-CIRCMAG,P-INDUT,P-FORCA-ENTREF}', 3, 5, false),
  ('PTC3213-2024-P3-Q1', 'PTC3213-2024-P3', 1, 3, 'Núcleo linear de três braços com dois entreferros: circuito análogo, relutâncias, fluxo, B e H num ponto, circuitação aberta, L_A e M_BA.', '{relutancia,entreferro,indutancia-propria,indutancia-mutua}', '{P-CIRCMAG,P-INDUT}', 1, 1, false),
  ('PTC3213-2024-P3-Q2', 'PTC3213-2024-P3', 2, 3.5, 'Atuador com ímã e dois entreferros: sentidos de B e H, Bₑ com ferro ideal e corrente com ferro não linear B = H/(H + 1400).', '{ima-permanente,entreferro,material-nao-linear}', '{P-IMA,P-NAOLINEAR}', 2, 3, false),
  ('PTC3213-2024-P3-Q3', 'PTC3213-2024-P3', 3, 3.5, 'Solenoide finito e bobina de 10 espiras na abertura: N₁ pelo campo na borda, mútua com sinal, força por ΔM/Δz e Hᵣ da borda.', '{biot-savart,indutancia-mutua,forca-lorentz,energia-magnetica}', '{P-FORCA-MUTUA,P-INDUT}', 3, 5, false),
  ('PTC3213-2023-P3-Q1', 'PTC3213-2023-P3', 1, 2.5, 'Coaxial com fatia condutora σ = 0,1 S/m: J, potência Joule, corrente, H e fluxo de Poynting.', '{conducao-joule,poynting,ampere-simetria}', '{P-POYNTING}', 1, 1, false),
  ('PTC3213-2023-P3-Q2', 'PTC3213-2023-P3', 2, 2.5, 'Núcleo ideal com três entreferros e três bobinas: L₁, qual mútua é positiva e M₁₂ com g₃ = 0.', '{relutancia,entreferro,indutancia-propria,indutancia-mutua}', '{P-INDUT,P-CIRCMAG}', 2, 3, false),
  ('PTC3213-2023-P3-Q3', 'PTC3213-2023-P3', 3, 2.5, 'Ímã de 5 cm com entreferro de 1 cm: sentido de H no ímã, Bₑ, corrente para 1 T com μr = 2000 e força no entreferro.', '{ima-permanente,entreferro,forca-entreferro}', '{P-IMA,P-FORCA-ENTREF}', 2, 4, false),
  ('PTC3213-2023-P3-Q4', 'PTC3213-2023-P3', 4, 2.5, 'Núcleo com ciclo de histerese em paralelogramo: corrente num ponto, energia num trecho e por ciclo, potência a 50 Hz.', '{histerese,energia-magnetica,ampere-simetria}', '{P-HIST}', 3, 5, false);

delete from public.fuja_taxonomies where subject_slug = 'estatistica' and exam = 'p3';
insert into public.fuja_taxonomies (subject_slug, exam, draft, summary) values
  ('estatistica', 'p3', true, 'A P3 de Estatística cobre o fim do programa: ANOVA (um e dois fatores) e regressão (simples, transformada e múltipla). O qui-quadrado caía na P3 até 2019 e hoje está na P2; os tópicos de aderência só aparecem no histórico.');
insert into public.fuja_topics (subject_slug, exam, slug, name, group_name, position)
select 'estatistica', 'p3', slug, name, group_name, position from (values
  ('anova-1f', 'ANOVA de um fator', 'ANOVA', 1),
  ('anova-2f-sem-rep', 'Dois fatores sem repetição (modelo aditivo)', 'ANOVA', 2),
  ('anova-2f-com-rep', 'Dois fatores com repetição e interação', 'ANOVA', 3),
  ('anova-gl-critico', 'Graus de liberdade, F crítico e valor-p', 'ANOVA', 4),
  ('reg-estimacao', 'Mínimos quadrados por somatórios', 'Regressão simples', 5),
  ('reg-correlacao', 'Correlação e R²', 'Regressão simples', 6),
  ('reg-inferencia', 'Testes e IC para β0 e β1', 'Regressão simples', 7),
  ('reg-previsao', 'IC da média e intervalo de previsão', 'Regressão simples', 8),
  ('reg-residuos', 'Resíduos (soma, SQRes, σ̂, padronizado)', 'Regressão simples', 9),
  ('reg-transformacao', 'Modelos linearizáveis (exponencial)', 'Regressão simples', 10),
  ('reg-comparar', 'Comparar duas retas', 'Regressão simples', 11),
  ('reg-mult-interp', 'Regressão múltipla: coeficientes e F global', 'Regressão múltipla', 12),
  ('reg-mult-f-parcial', 'Seleção de modelos: R² e F parcial', 'Regressão múltipla', 13),
  ('qui-quadrado', 'Qui-quadrado (aderência e independência)', 'Aderência', 14),
  ('ks-normalidade', 'Kolmogorov-Smirnov e normalidade', 'Aderência', 15)
) as t (slug, name, group_name, position);
insert into public.fuja_patterns (subject_slug, exam, code, name, recognize, method, position)
select 'estatistica', 'p3', code, name, recognize, method, position from (values
  ('P-ANOVA-RESUMO', 'ANOVA a partir de médias e desvios', 'Dão médias, desvios ou variâncias por grupo (às vezes com um valor ilegível e a média geral) e pedem SQT, QMD ou F.', 'Recupere o valor que falta pela média geral (ou média dos desvios). SQE = n·Σ(ȳi − ȳ)², SQD = (n − 1)·Σsi², gl k − 1 e N − k. Com n igual, QMD = média das variâncias.', 1),
  ('P-ANOVA-LACUNA', 'Completar tabela ANOVA', 'Tabela com buracos (café derramado, SQ na coluna errada) e assertivas sobre QM, F e decisão.', 'Escreva primeiro todos os gl a partir do desenho do experimento; SQ que falta = total − soma das outras; QM = SQ/gl; F = QM/QMRes; compare com F(α; gl efeito; gl resíduo).', 2),
  ('P-ANOVA-2F', 'ANOVA de dois fatores', 'Dois fatores (tensão × jogador, ângulo × velocidade), com ou sem réplica.', 'Sem réplica: gl a − 1, b − 1 e (a − 1)(b − 1) no resíduo, e não há interação. Com n réplicas: interação (a − 1)(b − 1) e resíduo ab(n − 1). Um F e um crítico por efeito.', 3),
  ('P-ANOVA-EFEITOS', 'SQ pelos efeitos estimados', 'Dão μ̂, α̂i, β̂j (e talvez alguns resíduos) de um modelo aditivo e apagaram os dados.', 'Complete α̂ e β̂ pela soma zero. SQA = b·Σα̂i², SQB = a·Σβ̂j². Resíduos somam zero por linha e coluna: complete a tabela e some os quadrados, ou use SQRes = SQT − SQA − SQB, com (a − 1)(b − 1) gl.', 4),
  ('P-LIMIAR-SQ', 'Qual SQ faz rejeitar', 'Pergunta ''para que H0 seja rejeitada, SQA deve ser…'' ou ''para p > 0,05, SQ deve ser…''.', 'Rejeita ⇔ F > Fc ⇔ SQ > gl·QMRes·Fc. p-valor grande ⇔ SQ abaixo do limiar. Acerte os gl do resíduo do desenho.', 5),
  ('P-REG-SOMAS', 'Reta a partir de somatórios', 'Dão n, ΣX, ΣY, ΣX², ΣY², ΣXY (ou médias, desvios e r).', 'Sxx = ΣX² − n·X̄², Sxy = ΣXY − n·X̄·Ȳ, Syy = ΣY² − n·Ȳ². b1 = Sxy/Sxx (= r·Sy/Sx), b0 = Ȳ − b1·X̄, SQReg = b1·Sxy, SQRes = Syy − SQReg, σ̂² = SQRes/(n − 2).', 6),
  ('P-REG-TESTE', 'Teste t e IC de β1', 'Testar β1 = c (às vezes c ≠ 0, unilateral) ou dar o IC de β1.', 't = (b1 − c)/√(σ̂²/Sxx), n − 2 gl. Unilateral: todo o α numa cauda. IC: b1 ± t(α/2)·ep. Para β1 = 0, F = t².', 7),
  ('P-IP', 'Intervalo de previsão × IC da média', 'Pedido individual (reembolso, futura observação) ou troca de nível (95% → 90%).', 'IC da média: Ŷ ± t·σ̂·√(1/n + (x0 − X̄)²/Sxx). IP: soma 1 dentro da raiz (ou σ̂² + σ̂Ŷ²). Trocar nível: mesmo centro, meia-largura × t novo/t antigo. gl = n − p − 1.', 8),
  ('P-RESIDUO', 'Propriedades dos resíduos', 'Resíduos num gráfico ou tabela; perguntam soma, SQRes, σ̂, Ȳ ou resíduo padronizado/studentizado.', 'Σe = 0 (logo Ȳ = Ŷ(X̄)). SQRes = Σe², σ̂ = √(SQRes/(n − 2)). z = e/σ̂; studentizado r = e/(σ̂√(1 − h)), h = 1/n + (x − X̄)²/Sxx.', 9),
  ('P-LOG', 'Linearizar modelo exponencial', 'Modelo Y = β0·exp(β1X) e uma lista de somas com ln.', 'Regrida ln Y em X. A inclinação é β1; o intercepto é ln β0: exponencie para β0 e para o IC de β0. O F testa β1 = 0 com (1; n − 2) gl. Ignore somas de Y e de ln X.', 10),
  ('P-MULT-INTERP', 'Interpretar regressão múltipla', 'Equação com dois preditores e frases sobre ''aumento de 100 km'' e sobre H0/H1.', 'βj = variação média de Y por unidade de Xj, fixadas as outras. F global: H0: β1 = β2 = 0; H1: pelo menos um βi ≠ 0. Frase sem ''fixado'' ou com H1 ''todos ≠ 0'' está errada.', 11),
  ('P-F-PARCIAL', 'Comparar modelos aninhados pelo R²', 'Tabela de modelos com R² (M1, M2, M3) e n.', 'F parcial = ((R²c − R²r)/q)/((1 − R²c)/(n − p − 1)), com (q; n − p − 1) gl. F de um modelo: (R²/p)/((1 − R²)/(n − p − 1)). Nunca escolha só pelo maior R².', 12),
  ('P-2RETAS', 'Comparar inclinações de duas retas', 'Duas amostras, duas retas, H0: β1 = γ1, com SQRes e SQT de cada uma.', 'Sxx de cada reta = (SQT − SQRes)/b². σ̂² = (SQRes1 + SQRes2)/(n1 + n2 − 4). T = (b1 − g1)/(σ̂·√(1/Sxx1 + 1/Sxx2)), compare com t(n1 + n2 − 4).', 13),
  ('P-CONCEITO', 'Decisão e significado das hipóteses', 'Pergunta conceitual: o que significa β = 0, ou qual decisão tomar dado F ou valor-p.', 'H0 é sempre ''sem efeito'' (β = 0: média de Y não muda com X). Rejeita se p < α ou F > Fc. Se o crítico depende de n, compare com o pior caso.', 14)
) as p (code, name, recognize, method, position);
insert into public.fuja_papers (id, subject_slug, exam, year, duration_min, complementary, statement_path, solution_path, position)
select id, 'estatistica', 'p3', year::smallint, duration_min::smallint, complementary, statement_path, solution_path, position from (values
  ('PRO3200-2025-P3', 2025, 120, false, 'estatistica/p3/PRO3200-2025-P3_enunciado.pdf', 'estatistica/p3/PRO3200-2025-P3_resolucao.pdf', 1),
  ('PRO3200-2024-P3', 2024, null, false, 'estatistica/p3/PRO3200-2024-P3_enunciado.pdf', 'estatistica/p3/PRO3200-2024-P3_resolucao.pdf', 2),
  ('PRO3200-2023-P3', 2023, null, false, 'estatistica/p3/PRO3200-2023-P3_enunciado.pdf', 'estatistica/p3/PRO3200-2023-P3_resolucao.pdf', 3)
) as p (id, year, duration_min, complementary, statement_path, solution_path, position);
insert into public.fuja_questions (id, paper_id, number, points, summary, topics, patterns, statement_page, solution_page, voided) values
  ('PRO3200-2025-P3-Q1', 'PRO3200-2025-P3', 1, 1, 'Bocais (4 tipos, n = 6): SQT a partir de F = 3,68 e da média das variâncias = 3.', '{anova-1f}', '{P-ANOVA-RESUMO}', 1, 1, false),
  ('PRO3200-2025-P3-Q2', 'PRO3200-2025-P3', 2, 1, 'Tintas × rolos (aditivo, 4 × 3) com SQT dado: F das tintas e partição da SQ.', '{anova-2f-sem-rep}', '{P-ANOVA-EFEITOS}', 1, 2, false),
  ('PRO3200-2025-P3-Q3', 'PRO3200-2025-P3', 3, 1, 'Fornecedores (4 × 31 peças): completar a ANOVA manchada de café e decidir.', '{anova-1f,anova-gl-critico}', '{P-ANOVA-LACUNA}', 1, 2, false),
  ('PRO3200-2025-P3-Q4', 'PRO3200-2025-P3', 4, 1, 'Regressão simples com n > 15 e F > 13: decisão sobre β1 = 0.', '{reg-inferencia,anova-gl-critico}', '{P-CONCEITO}', 2, 3, false),
  ('PRO3200-2025-P3-Q5', 'PRO3200-2025-P3', 5, 1, 'Tempo de percurso × distância e entregas (repete 2024 Q1).', '{reg-mult-interp}', '{P-MULT-INTERP}', 2, 4, false),
  ('PRO3200-2025-P3-Q6', 'PRO3200-2025-P3', 6, 1, 'Dois conjuntos com retas ajustadas: soma dos resíduos sem os dados.', '{reg-residuos}', '{P-RESIDUO}', 3, 5, false),
  ('PRO3200-2025-P3-Q7', 'PRO3200-2025-P3', 7, 1, 'Caixas (repete 2023 Q1): média e desvio do tipo 3 ilegíveis, dados a média geral e s̄.', '{anova-1f,anova-gl-critico}', '{P-ANOVA-RESUMO}', 3, 6, false),
  ('PRO3200-2025-P3-Q8', 'PRO3200-2025-P3', 8, 1, 'Do IC da média a 95% ao intervalo de previsão (n = 12, SQRes = 144).', '{reg-previsao}', '{P-IP}', 4, 7, false),
  ('PRO3200-2025-P3-Q9', 'PRO3200-2025-P3', 9, 1, 'Três modelos por R² (repete 2023 Q10): hipóteses e F parcial.', '{reg-mult-f-parcial}', '{P-F-PARCIAL}', 4, 8, false),
  ('PRO3200-2025-P3-Q10', 'PRO3200-2025-P3', 10, 1, 'Desgaste abrasivo em dois abrasivos: Sxx de cada reta pelo SQReg e teste t de inclinações iguais.', '{reg-comparar,reg-inferencia}', '{P-2RETAS}', 5, 9, false),
  ('PRO3200-2024-P3-Q1', 'PRO3200-2024-P3', 1, 1, 'Tempo de percurso × distância e entregas: interpretar coeficientes e hipóteses do F global.', '{reg-mult-interp}', '{P-MULT-INTERP}', 1, 1, false),
  ('PRO3200-2024-P3-Q2', 'PRO3200-2024-P3', 2, 1, 'Custo × unidades: modelo exponencial linearizado; teste F e estimativas de β0 e β1.', '{reg-transformacao,reg-inferencia}', '{P-LOG}', 1, 2, false),
  ('PRO3200-2024-P3-Q3', 'PRO3200-2024-P3', 3, 1, 'Resíduos lidos num gráfico: SQRes, Ȳ e σ̂.', '{reg-residuos}', '{P-RESIDUO}', 2, 4, false),
  ('PRO3200-2024-P3-Q4', 'PRO3200-2024-P3', 4, 1, 'Cimento, 3 tempos × 4 misturas × 3 réplicas: qual SQ de cada efeito dá p > 0,05 ou < 0,05.', '{anova-2f-com-rep,anova-gl-critico}', '{P-LIMIAR-SQ}', 2, 5, false),
  ('PRO3200-2024-P3-Q5', 'PRO3200-2024-P3', 5, 1, 'Pneus, 5 carros × 4 marcas (aditivo): SQA mínima para rejeitar H0 a 5%.', '{anova-2f-sem-rep,anova-gl-critico}', '{P-LIMIAR-SQ}', 3, 5, false),
  ('PRO3200-2024-P3-Q6', 'PRO3200-2024-P3', 6, 1, 'Significado de H0: β = 0 na regressão simples.', '{reg-inferencia}', '{P-CONCEITO}', 3, 6, false),
  ('PRO3200-2024-P3-Q7', 'PRO3200-2024-P3', 7, 1, 'M1 e M2 com n = 12: F parcial pelo R², previsão pontual e IC com t (não z).', '{reg-mult-f-parcial,reg-mult-interp,reg-previsao}', '{P-F-PARCIAL}', 3, 7, false),
  ('PRO3200-2024-P3-Q8', 'PRO3200-2024-P3', 8, 1, 'Intervalo de previsão a 95% (n = 12, 2 preditores) convertido para 90%.', '{reg-previsao}', '{P-IP}', 4, 8, false),
  ('PRO3200-2024-P3-Q9', 'PRO3200-2024-P3', 9, 1, 'Tintas × rolos (aditivo, 4 × 3): SQ pelos efeitos estimados e pelos resíduos guardados.', '{anova-2f-sem-rep}', '{P-ANOVA-EFEITOS}', 4, 8, false),
  ('PRO3200-2024-P3-Q10', 'PRO3200-2024-P3', 10, 1, 'DNA × 5 carboidratos (6 réplicas): SQEntre pelas médias e SQDentro = 2,01·SQEntre.', '{anova-1f,anova-gl-critico}', '{P-ANOVA-RESUMO}', 4, 10, false),
  ('PRO3200-2023-P3-Q1', 'PRO3200-2023-P3', 1, 1, 'Caixas: ANOVA de 1 fator a partir de médias e desvios, com a média do tipo 3 ilegível.', '{anova-1f,anova-gl-critico}', '{P-ANOVA-RESUMO}', 1, 1, false),
  ('PRO3200-2023-P3-Q2', 'PRO3200-2023-P3', 2, 1, 'Reembolso de viagem (n = 102): intervalo de previsão para 7 e 8 dias.', '{reg-previsao}', '{P-IP}', 1, 2, false),
  ('PRO3200-2023-P3-Q3', 'PRO3200-2023-P3', 3, 1, 'Fertilizante × produtividade: reta e R² a partir de médias, desvios e r = 0,92.', '{reg-correlacao,reg-estimacao}', '{P-REG-SOMAS}', 2, 3, false),
  ('PRO3200-2023-P3-Q4', 'PRO3200-2023-P3', 4, 1, 'Tempo de percurso × distância e entregas: interpretar coeficientes e hipóteses do F global.', '{reg-mult-interp}', '{P-MULT-INTERP}', 2, 4, false),
  ('PRO3200-2023-P3-Q5', 'PRO3200-2023-P3', 5, 1, 'Custo × unidades: modelo exponencial linearizado por ln; teste F e IC de β0.', '{reg-transformacao,reg-inferencia}', '{P-LOG}', 3, 5, false),
  ('PRO3200-2023-P3-Q6', 'PRO3200-2023-P3', 6, 1, 'Despesa × duração (n = 102): reta por somatórios, teste t unilateral de β1 = 13 e IC.', '{reg-inferencia,reg-estimacao}', '{P-REG-TESTE}', 3, 6, false),
  ('PRO3200-2023-P3-Q7', 'PRO3200-2023-P3', 7, 1, 'Tensão da corda × jogador, uma medida por casela: completar a ANOVA e decidir os efeitos.', '{anova-2f-sem-rep,anova-gl-critico}', '{P-ANOVA-2F}', 3, 7, false),
  ('PRO3200-2023-P3-Q8', 'PRO3200-2023-P3', 8, 1, 'Equipamento de corte, 3 velocidades × 3 ângulos × 2 réplicas: completar a ANOVA.', '{anova-2f-com-rep,anova-gl-critico}', '{P-ANOVA-LACUNA}', 4, 8, false),
  ('PRO3200-2023-P3-Q9', 'PRO3200-2023-P3', 9, 1, 'Prazo de prateleira (n = 6): reconstruir Y em X = 15 pelos ICs e calcular os resíduos padronizado e studentizado.', '{reg-residuos,reg-inferencia}', '{P-RESIDUO}', 5, 10, false),
  ('PRO3200-2023-P3-Q10', 'PRO3200-2023-P3', 10, 1, 'Três modelos por R² (n = 30): F parcial de X1 dado X2 e F de M1.', '{reg-mult-f-parcial}', '{P-F-PARCIAL}', 5, 11, false);

delete from public.fuja_taxonomies where subject_slug = 'fisica-2' and exam = 'p2';
insert into public.fuja_taxonomies (subject_slug, exam, draft, summary) values
  ('fisica-2', 'p2', true, 'Em Física II, o que cai na P2 muda de turma para turma (cada engenharia tem um ritmo): nas provas que temos, 2023 e 2025 foram só de oscilações, 2024 só de ondas, e 2021 e 2022 misturaram as duas coisas. Por isso a matéria está organizada por blocos de conteúdo: confira no programa da sua turma quais blocos caem na sua prova.');
insert into public.fuja_topics (subject_slug, exam, slug, name, group_name, position)
select 'fisica-2', 'p2', slug, name, group_name, position from (values
  ('mhs-molas', 'MHS, molas e pêndulo', 'Oscilações', 1),
  ('amortecimento', 'Oscilador amortecido: regimes e decaimento', 'Oscilações', 2),
  ('condicoes-iniciais', 'Condições iniciais e constantes da solução', 'Oscilações', 3),
  ('forcado-amplitude', 'Oscilador forçado: amplitude e fase', 'Oscilações', 4),
  ('ressonancia-potencia', 'Ressonância: potência, largura e fator Q', 'Oscilações', 5),
  ('ondas-progressivas', 'Ondas progressivas: v, λ, T e gráficos', 'Ondas', 6),
  ('energia-onda', 'Energia e potência de ondas', 'Ondas', 7),
  ('pulsos-reflexao', 'Pulsos e reflexão', 'Ondas', 8),
  ('ondas-estacionarias', 'Ondas estacionárias e modos normais', 'Ondas', 9),
  ('batimentos', 'Batimentos e velocidade de grupo', 'Ondas', 10),
  ('tubos-sonoros', 'Som e tubos sonoros', 'Ondas', 11)
) as t (slug, name, group_name, position);
insert into public.fuja_patterns (subject_slug, exam, code, name, recognize, method, position)
select 'fisica-2', 'p2', code, name, recognize, method, position from (values
  ('P-COEF', 'Identificar γ, ω₀ e F₀/m', 'Equação ẍ + Bẋ + Cx = … dada, ou m, k e b no enunciado', 'Compare termo a termo com ẍ + γẋ + ω₀²x = (F₀/m) cos Ωt: γ = b/m, ω₀² = k/m. Com duas molas no mesmo bloco, some as constantes.', 1),
  ('P-REGIME', 'Qual é o regime?', 'Pedem o regime do movimento ou a forma da solução/velocidade', 'Compare γ/2 com ω₀: menor → subcrítico (oscila com ω = √(ω₀² − γ²/4)); igual → crítico, e^(−γt/2)(A₀ + B₀t); maior → supercrítico, duas exponenciais com β = √(γ²/4 − ω₀²). Oscilando exatamente em ω₀ e sem perda: MHS.', 2),
  ('P-DECAIMENTO', 'Decaimento da amplitude', 'A amplitude cai para uma fração conhecida depois de N oscilações', 'A(t) = A₀ e^(−γt/2): o expoente é γt/2, não γt. Depois, ω₀² = ω² + γ²/4 com ω = 2π/T.', 3),
  ('P-CI', 'Condições iniciais', 'Pedem as constantes (A₀, B₀, A, φ) da solução', 'Escreva x(t) completo (transiente + estacionário, se houver força), derive e imponha x(0) e ẋ(0). Cuide do sinal da velocidade inicial.', 4),
  ('P-AMP', 'Amplitude e fase estacionárias', 'Força F₀ cos Ωt e pedem A(Ω), φ(Ω) ou x(t) no regime estacionário', 'A = (F₀/m)/√((ω₀² − Ω²)² + γ²Ω²), tan φ = −γΩ/(ω₀² − Ω²). O bloco oscila com a frequência Ω da força, não com ω₀.', 5),
  ('P-AMP-MAX', 'Amplitude na ressonância', 'Pedem a maior amplitude possível, ou a amplitude em Ω = ω₀', 'Em Ω = ω₀: A = F₀/(mγω₀) = F₀/(bω₀). Máximo exato (sem amortecimento fraco): Ω² = ω₀² − γ²/2 e A_max = (F₀/m)/(γ√(ω₀² − γ²/4)).', 6),
  ('P-FASE', 'Fase perto da ressonância', 'Frequência da força ajustada logo abaixo ou acima de ω₀', 'φ = −arctan(γΩ/(ω₀² − Ω²)): Ω → ω₀ dá φ → −π/2 (o movimento atrasa um quarto de ciclo). Valores exatos: calcule tan φ e escolha o quadrante pelo sinal de ω₀² − Ω².', 7),
  ('P-LARGURA', 'Ler a curva de ressonância', 'Gráfico de P̄(Ω) ou de A²(Ω) com pico', 'Pico em ω₀; largura total à meia altura = γ; Q = ω₀/γ; P̄_max = F₀²/(2mγ). Mesma largura ⇒ mesmo γ.', 8),
  ('P-ONDA-GRAF', 'Ler a onda no gráfico', 'Gráficos u × t, u × x ou instantâneos em tempos diferentes', 'u × t dá T e A; u × x dá λ; o deslocamento entre instantâneos dá v e o sentido. Monte y = A cos(kx ∓ ωt + φ) e fixe φ por um ponto conhecido.', 9),
  ('P-RELACOES', 'Relações básicas da onda', 'Tensão, densidade, tempos ou distâncias dados; pedem v, λ ou T', 'v = λ/T = ω/k = √(F/µ). Do vale à crista passa meio período. Velocidade máxima de um ponto da corda é Aω (não é v).', 10),
  ('P-POT-ONDA', 'Potência transportada', 'Pedem a potência média de uma onda numa corda, ou como ela muda', 'P = ½µω²A²v. Com F e µ fixos, v não muda: mudar λ obriga ω a mudar na proporção inversa.', 11),
  ('P-PULSO', 'Pulso e reflexão', 'Pulso f(αx ± βt) dado; pedem posição do pico ou o pulso refletido', 'Mesmo sinal entre x e t ⇒ vai para −x; v = β/α; pico onde o argumento zera. Extremidade fixa inverte o pulso, solta não inverte; o refletido troca o sinal de t.', 12),
  ('P-MODOS', 'Modos normais da corda', 'Corda com extremidades fixas, harmônicos ou frequências consecutivas', 'λₙ = 2L/n, fₙ = n·v/(2L); fₙ₊₁ − fₙ = f₁; f ∝ √F. Conte os ventres para achar n.', 13),
  ('P-ESTAC', 'Anatomia da onda estacionária', 'Duas ondas iguais em sentidos opostos, ou ponto num ventre', 'Nós a cada λ/2; o ventre oscila com amplitude 2A e velocidade máxima 2Aω; o período é o das ondas que se somam.', 14),
  ('P-BATIMENTO', 'Batimentos', 'Padrão de batimento no gráfico, ou dois sons/tubos de frequências próximas', 'f_b = |f₁ − f₂| (máximos de intensidade por segundo). Envoltória com Δk/2 e Δω/2; v_g = Δω/Δk, v_f = ω̄/k̄. Tubo aberto nas duas pontas: f = n·v/(2L).', 15)
) as p (code, name, recognize, method, position);
insert into public.fuja_papers (id, subject_slug, exam, year, duration_min, complementary, statement_path, solution_path, position)
select id, 'fisica-2', 'p2', year::smallint, duration_min::smallint, complementary, statement_path, solution_path, position from (values
  ('4323102-2025-P2', 2025, null, false, 'fisica-2/p2/4323102-2025-P2_enunciado.pdf', 'fisica-2/p2/4323102-2025-P2_resolucao.pdf', 1),
  ('4323102-2024-P2', 2024, null, false, 'fisica-2/p2/4323102-2024-P2_enunciado.pdf', 'fisica-2/p2/4323102-2024-P2_resolucao.pdf', 2),
  ('4323102-2023-P2', 2023, null, false, 'fisica-2/p2/4323102-2023-P2_enunciado.pdf', 'fisica-2/p2/4323102-2023-P2_resolucao.pdf', 3),
  ('4323102-2022-P2', 2022, null, false, 'fisica-2/p2/4323102-2022-P2_enunciado.pdf', 'fisica-2/p2/4323102-2022-P2_resolucao.pdf', 4),
  ('4323101-2021-P2', 2021, null, false, 'fisica-2/p2/4323101-2021-P2_enunciado.pdf', 'fisica-2/p2/4323101-2021-P2_resolucao.pdf', 5)
) as p (id, year, duration_min, complementary, statement_path, solution_path, position);
insert into public.fuja_questions (id, paper_id, number, points, summary, topics, patterns, statement_page, solution_page, voided) values
  ('4323102-2025-P2-Q1', '4323102-2025-P2', 1, 0.5, 'Amplitude cai a 1/e² em duas oscilações: coeficiente B = γ.', '{amortecimento}', '{P-DECAIMENTO}', 1, 1, false),
  ('4323102-2025-P2-Q2', '4323102-2025-P2', 2, 1, 'Mesmo oscilador: coeficiente C = ω₀².', '{amortecimento}', '{P-DECAIMENTO}', 1, 2, false),
  ('4323102-2025-P2-Q3', '4323102-2025-P2', 3, 1.5, 'Mesmo oscilador: amplitude pelas condições iniciais.', '{condicoes-iniciais}', '{P-CI}', 2, 2, false),
  ('4323102-2025-P2-Q4', '4323102-2025-P2', 4, 2, 'Mesmo oscilador, agora forçado: amplitude máxima estacionária.', '{forcado-amplitude}', '{P-AMP-MAX}', 2, 3, false),
  ('4323102-2025-P2-Q5', '4323102-2025-P2', 5, 1, 'Duas curvas de potência: razão entre as massas.', '{ressonancia-potencia}', '{P-LARGURA}', 3, 4, false),
  ('4323102-2025-P2-Q6', '4323102-2025-P2', 6, 1.5, 'Mesmo gráfico: amplitude do oscilador 2 na ressonância.', '{ressonancia-potencia,forcado-amplitude}', '{P-LARGURA}', 3, 5, false),
  ('4323102-2025-P2-Q7', '4323102-2025-P2', 7, 1, 'Força logo abaixo de ω₀: fase do movimento (repetida de 2023).', '{forcado-amplitude}', '{P-FASE}', 4, 6, false),
  ('4323102-2025-P2-Q8', '4323102-2025-P2', 8, 1.5, 'Mesma situação: amplitude na ressonância (repetida de 2023).', '{forcado-amplitude}', '{P-AMP-MAX}', 4, 6, false),
  ('4323102-2024-P2-Q1', '4323102-2024-P2', 1, 0.5, 'Gráficos u × t e u × x: velocidade de propagação.', '{ondas-progressivas}', '{P-ONDA-GRAF}', 1, 1, false),
  ('4323102-2024-P2-Q2', '4323102-2024-P2', 2, 0.5, 'Mesma onda: velocidade transversal máxima de um ponto.', '{ondas-progressivas}', '{P-RELACOES}', 1, 2, false),
  ('4323102-2024-P2-Q3', '4323102-2024-P2', 3, 1, 'Cabo submarino: comprimento de onda a partir de tensão, densidade e tempo vale-crista.', '{ondas-progressivas}', '{P-RELACOES}', 1, 2, false),
  ('4323102-2024-P2-Q4', '4323102-2024-P2', 4, 1, 'Fio de aço: potência média transportada.', '{energia-onda}', '{P-POT-ONDA}', 2, 3, false),
  ('4323102-2024-P2-Q5', '4323102-2024-P2', 5, 1, 'Mesmo fio: efeito de dobrar λ na potência.', '{energia-onda}', '{P-POT-ONDA}', 2, 4, false),
  ('4323102-2024-P2-Q6', '4323102-2024-P2', 6, 1, 'Pulso gaussiano: sentido, velocidade e posição do pico.', '{pulsos-reflexao}', '{P-PULSO}', 2, 4, false),
  ('4323102-2024-P2-Q7', '4323102-2024-P2', 7, 1, 'Mesmo pulso: reflexão em extremidade solta.', '{pulsos-reflexao}', '{P-PULSO}', 2, 5, false),
  ('4323102-2024-P2-Q8', '4323102-2024-P2', 8, 0.5, 'Onda estacionária: distância entre nós.', '{ondas-estacionarias}', '{P-ESTAC}', 2, 5, false),
  ('4323102-2024-P2-Q9', '4323102-2024-P2', 9, 0.5, 'Mesma onda: período de um ponto do ventre.', '{ondas-estacionarias}', '{P-ESTAC}', 3, 6, false),
  ('4323102-2024-P2-Q10', '4323102-2024-P2', 10, 0.5, 'Mesma onda: velocidade máxima de um ponto do ventre.', '{ondas-estacionarias}', '{P-ESTAC}', 3, 6, false),
  ('4323102-2024-P2-Q11', '4323102-2024-P2', 11, 1, 'Dois modos consecutivos: frequência do quarto modo.', '{ondas-estacionarias}', '{P-MODOS}', 3, 7, false),
  ('4323102-2024-P2-Q12', '4323102-2024-P2', 12, 1.5, 'Mesma corda: efeito de mudar a tensão no 4º modo.', '{ondas-estacionarias}', '{P-MODOS}', 3, 7, false),
  ('4323102-2023-P2-Q1', '4323102-2023-P2', 1, 0.5, 'Pêndulo oscilando na frequência natural: identificar o regime.', '{mhs-molas,amortecimento}', '{P-REGIME}', 1, 1, false),
  ('4323102-2023-P2-Q2', '4323102-2023-P2', 2, 1, 'Amplitude cai a e^(−1/2) em 10 oscilações: obter γ = b/M.', '{amortecimento}', '{P-DECAIMENTO}', 1, 2, false),
  ('4323102-2023-P2-Q3', '4323102-2023-P2', 3, 1.5, 'Mesmo carro: constante elástica efetiva a partir de ω e γ.', '{amortecimento}', '{P-DECAIMENTO}', 2, 3, false),
  ('4323102-2023-P2-Q4', '4323102-2023-P2', 4, 0.5, 'Placa com mola e amortecedor: ω₀ e γ.', '{amortecimento}', '{P-COEF}', 2, 4, false),
  ('4323102-2023-P2-Q5', '4323102-2023-P2', 5, 0.5, 'Placa supercrítica: expressão da velocidade.', '{amortecimento}', '{P-REGIME}', 2, 5, false),
  ('4323102-2023-P2-Q6', '4323102-2023-P2', 6, 1.5, 'Placa supercrítica: constantes A₀ e B₀ pelas condições iniciais.', '{condicoes-iniciais}', '{P-CI}', 3, 5, false),
  ('4323102-2023-P2-Q7', '4323102-2023-P2', 7, 0.5, 'Força com frequência logo abaixo de ω₀: fase do movimento.', '{forcado-amplitude}', '{P-FASE}', 3, 6, false),
  ('4323102-2023-P2-Q8', '4323102-2023-P2', 8, 1, 'Mesma situação: amplitude na ressonância.', '{forcado-amplitude}', '{P-AMP-MAX}', 3, 7, false),
  ('4323102-2023-P2-Q9', '4323102-2023-P2', 9, 0.5, 'Oscilador crítico forçado: amplitude estacionária.', '{forcado-amplitude}', '{P-AMP}', 4, 8, false),
  ('4323102-2023-P2-Q10', '4323102-2023-P2', 10, 0.5, 'Mesmo oscilador: fase do regime estacionário.', '{forcado-amplitude}', '{P-FASE}', 4, 9, false),
  ('4323102-2023-P2-Q11', '4323102-2023-P2', 11, 1, 'Mesmo oscilador: constante A₀ pela posição inicial.', '{condicoes-iniciais}', '{P-CI}', 4, 9, false),
  ('4323102-2023-P2-Q12', '4323102-2023-P2', 12, 1, 'Mesmo oscilador: constante B₀ pela velocidade inicial.', '{condicoes-iniciais}', '{P-CI}', 4, 10, false),
  ('4323102-2022-P2-Q1', '4323102-2022-P2', 1, 0.5, 'Bloco entre duas molas: força elástica resultante.', '{mhs-molas}', '{P-COEF}', 1, 1, false),
  ('4323102-2022-P2-Q2', '4323102-2022-P2', 2, 0.5, 'Duas molas no mesmo bloco: frequência natural.', '{mhs-molas}', '{P-COEF}', 1, 2, false),
  ('4323102-2022-P2-Q3', '4323102-2022-P2', 3, 1.5, 'Oscilador forçado e amortecido: x(t) no regime estacionário.', '{forcado-amplitude}', '{P-AMP}', 2, 2, false),
  ('4323102-2022-P2-Q4', '4323102-2022-P2', 4, 0.5, 'Curva de ressonância A²(ω): coeficiente de viscosidade pela largura.', '{ressonancia-potencia}', '{P-LARGURA}', 2, 3, false),
  ('4323102-2022-P2-Q5', '4323102-2022-P2', 5, 1, 'Mesma curva: fator de qualidade.', '{ressonancia-potencia}', '{P-LARGURA}', 2, 4, false),
  ('4323102-2022-P2-Q6', '4323102-2022-P2', 6, 1, 'Mesma curva: amplitude da força a partir de A_máx.', '{ressonancia-potencia,forcado-amplitude}', '{P-AMP-MAX}', 3, 5, false),
  ('4323102-2022-P2-Q7', '4323102-2022-P2', 7, 1, 'Onda estacionária no 4º harmônico: comprimento da corda.', '{ondas-estacionarias}', '{P-MODOS}', 3, 5, false),
  ('4323102-2022-P2-Q8', '4323102-2022-P2', 8, 1, 'Mesma corda: tensão para o 2º harmônico com a mesma frequência.', '{ondas-estacionarias}', '{P-MODOS}', 3, 6, false),
  ('4323102-2022-P2-Q9', '4323102-2022-P2', 9, 1, 'Padrão de batimento no espaço: números de onda das duas ondas.', '{batimentos}', '{P-BATIMENTO}', 4, 7, false),
  ('4323102-2022-P2-Q10', '4323102-2022-P2', 10, 1, 'Mesmo batimento: velocidade de grupo.', '{batimentos}', '{P-BATIMENTO}', 4, 8, false),
  ('4323102-2022-P2-Q11', '4323102-2022-P2', 11, 1, 'Mesmo batimento: velocidade de fase.', '{batimentos}', '{P-BATIMENTO}', 4, 8, false),
  ('4323101-2021-P2-Q1', '4323101-2021-P2', 1, 2, 'Oscilador forçado com γ grande: amplitude máxima exata (sem aproximação de amortecimento fraco).', '{forcado-amplitude}', '{P-AMP-MAX}', 1, 1, false),
  ('4323101-2021-P2-Q2', '4323101-2021-P2', 2, 2, 'Três instantâneos de uma onda: tirar λ, T e fase e calcular y(x, t).', '{ondas-progressivas}', '{P-ONDA-GRAF}', 2, 2, false),
  ('4323101-2021-P2-Q3', '4323101-2021-P2', 3, 2, 'Onda estacionária no 3º harmônico: tensão a partir de k, ω e da massa da corda.', '{ondas-estacionarias}', '{P-MODOS}', 2, 3, false),
  ('4323101-2021-P2-Q4', '4323101-2021-P2', 4, 2, 'Ventre do modo fundamental passando pelo equilíbrio: amplitude a partir da velocidade.', '{ondas-estacionarias}', '{P-ESTAC}', 2, 4, false),
  ('4323101-2021-P2-Q5', '4323101-2021-P2', 5, 2, 'Batimento entre dois tubos abertos: comprimento do segundo instrumento.', '{batimentos,tubos-sonoros}', '{P-BATIMENTO}', 3, 5, false);

delete from public.fuja_taxonomies where subject_slug = 'fisica-2' and exam = 'p3';
insert into public.fuja_taxonomies (subject_slug, exam, draft, summary) values
  ('fisica-2', 'p3', true, 'A P3 de Física II cobre a parte de ondas que não caiu na P2, e isso varia por ano: em 2023 e 2025 a P3 pegou cordas e som; em 2024, só som. Os tópicos usam os mesmos nomes do Fuja das P2, com o som dividido em partes, porque é onde a P3 concentra as questões.');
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

delete from public.fuja_taxonomies where subject_slug = 'fisica-4' and exam = 'p2';
insert into public.fuja_taxonomies (subject_slug, exam, draft, summary) values
  ('fisica-4', 'p2', true, 'Conteúdo da P2: relatividade (dinâmica), radiação de corpo negro, fótons, ondas de matéria e mecânica quântica introdutória.');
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

delete from public.fuja_taxonomies where subject_slug = 'fisica-4' and exam = 'p3';
insert into public.fuja_taxonomies (subject_slug, exam, draft, summary) values
  ('fisica-4', 'p3', true, 'A P3 de Física IV cobre a mecânica quântica do fim do programa, e as provas de 2016 a 2025 seguem o mesmo esqueleto: uma questão de função de onda (gaussiana) ou poço infinito, uma de potencial por partes com condições de contorno e uma de átomo de hidrogênio. Os tópicos usam os mesmos nomes do Fuja das P2, divididos em partes mais finas porque a P3 concentra tudo nessa área.');
insert into public.fuja_topics (subject_slug, exam, slug, name, group_name, position)
select 'fisica-4', 'p3', slug, name, group_name, position from (values
  ('normalizacao', 'Normalização da função de onda', 'Função de onda', 1),
  ('estacionarios', 'Estados estacionários: energia e U(x)', 'Função de onda', 2),
  ('valores-esperados', 'Valores esperados ⟨x⟩ e ⟨x²⟩', 'Função de onda', 3),
  ('incerteza', 'Princípio da incerteza', 'Função de onda', 4),
  ('oscilador', 'Oscilador harmônico (gaussiana)', 'Função de onda', 5),
  ('poco-infinito', 'Poço de potencial infinito (1D e 2D)', 'Potenciais em 1D', 6),
  ('poco-finito', 'Poços finitos e paredes mistas', 'Potenciais em 1D', 7),
  ('barreiras', 'Degraus e barreiras de potencial', 'Potenciais em 1D', 8),
  ('condicoes-contorno', 'Condições de contorno e continuidade', 'Potenciais em 1D', 9),
  ('regiao-proibida', 'Penetração na região classicamente proibida', 'Potenciais em 1D', 10),
  ('funcao-1s', 'Hidrogênio 1s: normalização, ⟨r⟩ e probabilidades', 'Átomos', 11),
  ('prob-radial', 'Densidade radial e raio mais provável', 'Átomos', 12),
  ('numeros-quanticos', 'Números quânticos e momento angular', 'Átomos', 13),
  ('transicoes', 'Níveis de energia e fótons', 'Átomos', 14),
  ('exclusao', 'Exclusão de Pauli e camadas', 'Átomos', 15)
) as t (slug, name, group_name, position);
insert into public.fuja_patterns (subject_slug, exam, code, name, recognize, method, position)
select 'fisica-4', 'p3', code, name, recognize, method, position from (values
  ('P-GAUSS', 'Gaussiana: normalizar e tirar E, U, Δx e Δp', 'Ψ = A·exp(−c·x²)·exp(−iωt): pedem A, a energia, U(x), ⟨x²⟩ ou as incertezas.', '|Ψ|² dobra o expoente: α = 2c. A = (α/π)^(1/4). E = ℏ × (coeficiente de t na fase). U(x): ponha Ψ na equação de Schrödinger e isole. ⟨x⟩ = 0 por simetria, ⟨x²⟩ = 1/(2α), Δp ≥ ℏ/(2Δx).', 1),
  ('P-POCO', 'Poço infinito', 'Partícula numa caixa de paredes infinitas; pedem Eₙ, o fóton de uma transição ou a probabilidade num trecho.', 'ψₙ = √(2/a)·sen(nπx/a), Eₙ = n²h²/(8ma²) = n²π²ℏ²/(2ma²). Fóton: λ = hc/(Eᵢ − E_f). Probabilidade: ∫|ψ|² com ∫sen²(αx)dx = x/2 − sen(2αx)/(4α), do formulário.', 2),
  ('P-REGIOES', 'Função de onda por região', 'Potencial por partes (degrau, parede, poço finito, barreira); pedem a equação de Schrödinger e a solução em cada região.', 'E > U: ψ'''' = −k²ψ, seno e cosseno ou e^(±ikx), k = √(2m(E − U))/ℏ. E < U: ψ'''' = γ²ψ, exponenciais, γ = √(2m(U − E))/ℏ; numa região que vai ao infinito, descarte a que explode. U = ∞: ψ = 0.', 3),
  ('P-CONTORNO', 'Condições de contorno', 'Pedem as condições de continuidade nas fronteiras ou o sistema de equações das constantes.', 'Salto finito de U: ψ e ψ'' contínuas. Parede infinita: só ψ = 0, a derivada pode saltar. Uma equação por condição; não resolva o sistema se o enunciado não pedir.', 4),
  ('P-PROIBIDA', 'Probabilidade na região proibida', 'Pedem a probabilidade (ou ⟨x⟩) na região onde E < U, em função das constantes.', 'Integre |ψ|² = F²e^(−2γx) só na região (de L a ∞, ou de −∞ a 0): P = F²e^(−2γL)/(2γ). Para ⟨x⟩, ∫x·e^(2γx)dx com u = 2γx e ∫u·e^u du = −1.', 5),
  ('P-1S', 'Hidrogênio 1s: normalizar e integrar', 'ψ = C·e^(−r/a₀); pedem C, ⟨r⟩ ou a probabilidade além de um raio.', 'dV = 4πr²dr e x = 2r/a₀: tudo vira ∫xⁿe^(−x)dx = n! ou a integral incompleta do formulário. C = 1/√(πa₀³), ⟨r⟩ = 3a₀/2, P(r > a₀) = 5/e².', 6),
  ('P-RADIAL', 'Densidade radial e raio mais provável', 'Pedem P(r) ou a distância em que é mais provável achar o elétron.', 'P(r) = 4πr²|ψ|²; dP/dr = 0 e descarte r = 0. No 1s, r = a₀: o raio de Bohr vira a distância mais provável.', 7),
  ('P-QUANTICOS', 'Números quânticos e momento angular', 'Pedem n, ℓ, mℓ, ms de um estado, o módulo de L, Lz ou quantos estados cabem numa camada.', 'L = √(ℓ(ℓ+1))·ℏ, Lz = mℓ·ℏ. ψ sem dependência angular ⇒ ℓ = 0 e L = 0 (não ℏ, como em Bohr). Camada n: ℓ = 0…n−1, mℓ = −ℓ…ℓ, ms = ±1/2, total 2n².', 8),
  ('P-NIVEIS', 'Transições e fótons', 'Elétron muda de nível no hidrogênio, num átomo blindado ou num poço; pedem a energia ou o λ do fóton.', 'Eₙ = −13,6·Z_ef²/n² eV (Z_ef = Z − elétrons internos). E_fóton = |Eᵢ − E_f| e λ = hc/E, com hc ≈ 1240 eV·nm.', 9),
  ('P-PAULI', 'Exclusão e preenchimento', 'Vários elétrons num átomo ou numa caixa; pedem a configuração ou quantos elétrons cabem.', 'Um elétron por (n, ℓ, mℓ, ms). Preencha de baixo para cima: camada K tem 2, L tem 8. Na caixa 2D, conte as degenerescências (n, m) e (m, n) e multiplique por 2 do spin.', 10),
  ('P-INCERTEZA', 'Estimativa por Heisenberg', 'Partícula confinada ou estado de vida curta; pedem a incerteza mínima em velocidade, momento ou energia.', 'Δx·Δp ≥ ℏ/2 (Δx = largura do poço, ou comprimento do pulso cτ); ΔE·Δt ≥ ℏ/2. Use o ℏ do formulário (≈ 10⁻³⁴ J·s).', 11),
  ('P-ESTACIONARIO', 'Estado estacionário ou não', 'Dão Ψ(x, 0) ou Ψ(x, t) e perguntam se é estacionário, ou pedem ∂Ψ/∂t.', 'Estacionário ⇔ Ψ = ψ(x)·e^(−iEt/ℏ) com Hψ = Eψ. Para ∂Ψ/∂t, use iℏ∂Ψ/∂t = −(ℏ²/2m)∂²Ψ/∂x² + UΨ no instante dado.', 12)
) as p (code, name, recognize, method, position);
insert into public.fuja_papers (id, subject_slug, exam, year, duration_min, complementary, statement_path, solution_path, position)
select id, 'fisica-4', 'p3', year::smallint, duration_min::smallint, complementary, statement_path, solution_path, position from (values
  ('4323204-2025-P3', 2025, null, false, 'fisica-4/p3/4323204-2025-P3_enunciado.pdf', 'fisica-4/p3/4323204-2025-P3_resolucao.pdf', 1),
  ('4323204-2024-P3', 2024, null, false, 'fisica-4/p3/4323204-2024-P3_enunciado.pdf', 'fisica-4/p3/4323204-2024-P3_resolucao.pdf', 2),
  ('4323204-2023-P3', 2023, null, false, 'fisica-4/p3/4323204-2023-P3_enunciado.pdf', 'fisica-4/p3/4323204-2023-P3_resolucao.pdf', 3)
) as p (id, year, duration_min, complementary, statement_path, solution_path, position);
insert into public.fuja_questions (id, paper_id, number, points, summary, topics, patterns, statement_page, solution_page, voided) values
  ('4323204-2025-P3-Q1', '4323204-2025-P3', 1, 3, 'Gaussiana A·exp[−a(mx²/ℏ + it)]: normalização, U(x) pela equação de Schrödinger, ⟨x²⟩, Δx e Δp.', '{normalizacao,estacionarios,valores-esperados,incerteza,oscilador}', '{P-GAUSS}', 1, 1, false),
  ('4323204-2025-P3-Q2', '4323204-2025-P3', 2, 3.5, 'Barreira U₀ entre 0 e L com parede infinita atrás: ψ em cada região e condições de contorno em 0 e L.', '{barreiras,condicoes-contorno}', '{P-CONTORNO,P-REGIOES}', 1, 2, false),
  ('4323204-2025-P3-Q3', '4323204-2025-P3', 3, 3.5, 'Hidrogênio 1s: L e P(r > a₀); lítio: camadas K e L, os 18 estados de n = 3 e fóton M → L com blindagem.', '{funcao-1s,numeros-quanticos,exclusao,transicoes}', '{P-1S,P-QUANTICOS,P-PAULI,P-NIVEIS}', 2, 3, false),
  ('4323204-2024-P3-Q1', '4323204-2024-P3', 1, 3, 'Poço finito assimétrico (U₁ à esquerda, U₂ à direita): constantes nulas, continuidade em 0 e L e probabilidade na região III.', '{poco-finito,condicoes-contorno,regiao-proibida}', '{P-CONTORNO,P-REGIOES,P-PROIBIDA}', 1, 1, false),
  ('4323204-2024-P3-Q2', '4323204-2024-P3', 2, 3, 'Gaussiana A·e^(−bmx²/ℏ)·e^(−ibt): normalização, energia pela fase, ⟨x⟩, ⟨x²⟩, Δx e Δp mínimo.', '{normalizacao,estacionarios,valores-esperados,incerteza,oscilador}', '{P-GAUSS}', 1, 2, false),
  ('4323204-2024-P3-Q3', '4323204-2024-P3', 3, 4, 'Hidrogênio 1s: densidade radial P(r), raio mais provável, L quântico versus Bohr e fóton de 2 → 1.', '{prob-radial,numeros-quanticos,transicoes}', '{P-RADIAL,P-QUANTICOS,P-NIVEIS}', 2, 3, false),
  ('4323204-2023-P3-Q1', '4323204-2023-P3', 1, 3, 'Poço infinito de largura a: Eₙ, λ do fóton na transição 3 → 2 e probabilidade entre a/4 e 3a/4.', '{poco-infinito,transicoes}', '{P-POCO,P-NIVEIS}', 1, 1, false),
  ('4323204-2023-P3-Q2', '4323204-2023-P3', 2, 4.5, 'Poço com parede finita U₀ à esquerda e infinita em x = L: ψ por região, contorno, P e ⟨x⟩ na região proibida e esboço.', '{poco-finito,condicoes-contorno,regiao-proibida,valores-esperados}', '{P-REGIOES,P-CONTORNO,P-PROIBIDA}', 1, 2, false),
  ('4323204-2023-P3-Q3', '4323204-2023-P3', 3, 2.5, 'Hidrogênio 1s com A·a₀^(−3/2)·e^(−r/a₀): ⟨r⟩, normalização e momento angular orbital.', '{funcao-1s,numeros-quanticos}', '{P-1S,P-QUANTICOS}', 2, 4, false);

delete from public.fuja_taxonomies where subject_slug = 'lab-poo' and exam = 'p3';
insert into public.fuja_taxonomies (subject_slug, exam, draft, summary) values
  ('lab-poo', 'p3', true, 'Não achamos P3 de 2021 a 2026. Esta página sai da P3 de 2016; uma prova de 2018 que o Polishare chama de P3, mas cuja capa diz "Prova 1 - 29/08/2018", entra só como material complementar. A prova mistura uma parte dissertativa de completar código (metade da nota) com 7 ou 8 testes de saída de programa e teoria. Provas mais recentes de outras etapas (P1 de 2022, P2 de 2019) mostram o mesmo formato e o conteúdo andando para a frente; veja as tendências do guia.');
insert into public.fuja_topics (subject_slug, exam, slug, name, group_name, position)
select 'lab-poo', 'p3', slug, name, group_name, position from (values
  ('excecoes', 'Exceções: throw, try/catch e fluxo', 'Exceções e arquivos', 1),
  ('excecao-propria', 'Classe de exceção própria (herda de runtime_error/logic_error)', 'Exceções e arquivos', 2),
  ('arquivos', 'Arquivos: ifstream/ofstream, eof, fail, bad, good', 'Exceções e arquivos', 3),
  ('stl-list', 'STL: list e iteradores', 'STL', 4),
  ('stl-vector', 'STL: vector, at, back e reverse_iterator', 'STL', 5),
  ('heranca-visibilidade', 'Herança e visibilidade (public, protected, private)', 'Orientação a objetos', 6),
  ('polimorfismo', 'Polimorfismo e métodos virtuais', 'Orientação a objetos', 7),
  ('cast', 'dynamic_cast e static_cast', 'Orientação a objetos', 8),
  ('ciclo-vida', 'Construtor, destrutor, new e delete', 'Orientação a objetos', 9),
  ('estaticos', 'Membros estáticos', 'Orientação a objetos', 10),
  ('encapsulamento', 'Encapsulamento', 'Fundamentos de C++', 11),
  ('namespaces-escopo', 'Namespaces, escopo de nomes e tipos', 'Fundamentos de C++', 12)
) as t (slug, name, group_name, position);
insert into public.fuja_patterns (subject_slug, exam, code, name, recognize, method, position)
select 'lab-poo', 'p3', code, name, recognize, method, position from (values
  ('P-LACUNA', 'Completar o código (lacunas)', 'Código com linhas em branco e um comentário dizendo o que fazer, com o valor de cada lacuna.', 'Leia primeiro os .h e o diagrama de classes: nomes de métodos, tipos e quem herda de quem. Em cada lacuna escreva um comando que compile: tipo certo, -> para ponteiro, ponto e vírgula. Exceção: throw new X("msg") e catch (X *e) { cout << e->what(); delete e; }.', 1),
  ('P-SAIDA', 'Qual a saída do programa', '"Quais são as saídas geradas no console?" com um main curto usando list, vector, namespaces ou atributos.', 'Desenhe a estrutura (lista ou vetor) e atualize a cada linha. Anote o que cada cout imprime, com vírgulas e espaços. Cuidado com push_front (inverte), reverse_iterator (inverte), int/int (trunca) e com iterador pego antes de inserir.', 2),
  ('P-EXC-FLUXO', 'Seguir o fluxo de uma exceção', 'Funções que fazem throw e um main com try e vários catch; pede a saída ou a afirmação incorreta.', 'Marque onde cada throw acontece. Do throw, pule direto para o primeiro catch compatível subindo a pilha; o resto do try não roda. Sem catch compatível: terminate. Veja se há delete do objeto lançado com new.', 3),
  ('P-AFIRM', 'Julgar afirmações I–IV', 'Afirmações numeradas sobre teoria (visibilidade, virtual, casts, arquivos) e alternativas do tipo "somente I e II".', 'Julgue cada uma sozinha. Procure a palavra trocada: upcasting/downcasting, ponteiro/objeto, compilação/execução, public/private por padrão. Uma F elimina várias alternativas.', 4),
  ('P-INCORRETA', 'Achar a afirmação incorreta (teoria)', '"Indique a afirmação incorreta" com cinco parágrafos longos de teoria.', 'Em geral só uma frase de um parágrafo está errada (ordem dos destrutores, estático sem objeto). Leia até o fim de cada alternativa antes de aceitar.', 5),
  ('P-BUG', 'Achar o erro do programa', 'Programa com saída errada mostrada (ex.: número repetido no arquivo) e alternativas com correções.', 'Simule o caso que dá errado, em geral a última volta do laço. Em leitura de arquivo, a regra é testar a própria leitura: if (arq >> x) ou while (arq >> x).', 6)
) as p (code, name, recognize, method, position);
insert into public.fuja_papers (id, subject_slug, exam, year, duration_min, complementary, statement_path, solution_path, position)
select id, 'lab-poo', 'p3', year::smallint, duration_min::smallint, complementary, statement_path, solution_path, position from (values
  ('PCS3111-2018-P3', 2018, 100, true, 'lab-poo/p3/PCS3111-2018-P3_enunciado.pdf', 'lab-poo/p3/PCS3111-2018-P3_resolucao.pdf', 1),
  ('PCS3111-2016-P3', 2016, null, false, 'lab-poo/p3/PCS3111-2016-P3_enunciado.pdf', 'lab-poo/p3/PCS3111-2016-P3_resolucao.pdf', 2)
) as p (id, year, duration_min, complementary, statement_path, solution_path, position);
insert into public.fuja_questions (id, paper_id, number, points, summary, topics, patterns, statement_page, solution_page, voided) values
  ('PCS3111-2018-P3-Q1', 'PCS3111-2018-P3', 1, 5.1, 'Urna Eletrônica: completar construtor com try/catch, votar com dynamic_cast, boletim com vector e iterador, leitura do arquivo e throw.', '{excecoes,excecao-propria,arquivos,cast,stl-list,stl-vector}', '{P-LACUNA}', 1, 1, false),
  ('PCS3111-2018-P3-Q2', 'PCS3111-2018-P3', 2, 0.7, 'Teste 1: leitura de arquivo que duplica o último número (lê sem testar se a leitura deu certo).', '{arquivos}', '{P-BUG}', 6, 7, false),
  ('PCS3111-2018-P3-Q3', 'PCS3111-2018-P3', 3, 0.7, 'Teste 2: classe com atributo chamado cout; qual cout cada linha usa.', '{namespaces-escopo,encapsulamento}', '{P-SAIDA}', 7, 9, false),
  ('PCS3111-2018-P3-Q4', 'PCS3111-2018-P3', 4, 0.7, 'Teste 3: f1(2) lança out_of_range logo na primeira chamada; o resto do try é pulado.', '{excecoes}', '{P-EXC-FLUXO}', 8, 11, false),
  ('PCS3111-2018-P3-Q5', 'PCS3111-2018-P3', 5, 0.7, 'Teste 4: o que os membros de uma classe derivada podem acessar da base.', '{heranca-visibilidade}', '{P-INCORRETA}', 9, 12, false),
  ('PCS3111-2018-P3-Q6', 'PCS3111-2018-P3', 6, 0.7, 'Teste 5: vector de ponteiros para Produto com back, at, [ ], pop_back e iterador.', '{stl-vector,ciclo-vida}', '{P-SAIDA}', 9, 13, false),
  ('PCS3111-2018-P3-Q7', 'PCS3111-2018-P3', 7, 0.7, 'Teste 6: list com push/pop e find; iterador pego com a lista ainda vazia.', '{stl-list}', '{P-SAIDA}', 10, 14, false),
  ('PCS3111-2018-P3-Q8', 'PCS3111-2018-P3', 8, 0.7, 'Teste 7: método virtual (ligação dinâmica) vs não virtual (ligação estática) chamado por ponteiro.', '{polimorfismo}', '{P-AFIRM}', 10, 15, false),
  ('PCS3111-2016-P3-Q1', 'PCS3111-2016-P3', 1, 2, 'Completar programa que lê arquivo de consumidores e lança FileMissingError e FileFormatError.', '{excecao-propria,excecoes,arquivos}', '{P-LACUNA}', 1, 1, false),
  ('PCS3111-2016-P3-Q2', 'PCS3111-2016-P3', 2, 3.2, 'list e vector de ASCII: saídas com iterador e reverse_iterator, separar pares/ímpares e vogais/consoantes.', '{stl-list,stl-vector}', '{P-SAIDA}', 5, 6, false),
  ('PCS3111-2016-P3-Q3', 'PCS3111-2016-P3', 3, 0.6, 'Teste 1: percorrer uma list de end() até begin() com iter--.', '{stl-list}', '{P-SAIDA}', 8, 10, false),
  ('PCS3111-2016-P3-Q4', 'PCS3111-2016-P3', 4, 0.6, 'Teste 2: bad, fail, eof e good em ofstream/ifstream.', '{arquivos}', '{P-AFIRM}', 8, 11, false),
  ('PCS3111-2016-P3-Q5', 'PCS3111-2016-P3', 5, 0.6, 'Teste 3: afirmação incorreta sobre herança (atributo estático, redefinição, substituição, sobrecarga).', '{estaticos,heranca-visibilidade,polimorfismo}', '{P-INCORRETA}', 9, 12, false),
  ('PCS3111-2016-P3-Q6', 'PCS3111-2016-P3', 6, 0.6, 'Teste 4: encapsulamento, protected vs private e visibilidade padrão de class.', '{encapsulamento,heranca-visibilidade}', '{P-AFIRM}', 9, 13, false),
  ('PCS3111-2016-P3-Q7', 'PCS3111-2016-P3', 7, 0.6, 'Teste 5: namespaces X e Y; divisão int/int e int/float.', '{namespaces-escopo}', '{P-SAIDA}', 10, 14, false),
  ('PCS3111-2016-P3-Q8', 'PCS3111-2016-P3', 8, 0.6, 'Teste 6: afirmação incorreta sobre construtores, destrutores e alocação dinâmica.', '{ciclo-vida,heranca-visibilidade}', '{P-INCORRETA}', 10, 15, false),
  ('PCS3111-2016-P3-Q9', 'PCS3111-2016-P3', 9, 0.6, 'Teste 7: exceção invalid_argument lançada em função interna; programa com e sem try/catch.', '{excecoes}', '{P-EXC-FLUXO}', 11, 16, false),
  ('PCS3111-2016-P3-Q10', 'PCS3111-2016-P3', 10, 0.6, 'Teste 8: dynamic_cast vs static_cast num downcast de A para B1/B2.', '{cast,polimorfismo}', '{P-AFIRM}', 12, 18, false);

delete from public.fuja_taxonomies where subject_slug = 'materiais' and exam = 'p3';
insert into public.fuja_taxonomies (subject_slug, exam, draft, summary) values
  ('materiais', 'p3', true, 'A P3 cobre o fim do programa: propriedades mecânicas II, propriedades térmicas e ópticas, degradação (corrosão e desgaste) e seleção de materiais. Não achamos P3 de 2021 a 2026: esta página sai de uma coletânea antiga e sem data de 10 questões de P3, mais 1 questão de P3 citada por um veterano.');
insert into public.fuja_topics (subject_slug, exam, slug, name, group_name, position)
select 'materiais', 'p3', slug, name, group_name, position from (values
  ('fluencia', 'Fluência', 'Propriedades mecânicas II', 1),
  ('impacto-transicao', 'Impacto Charpy e transição dúctil-frágil', 'Propriedades mecânicas II', 2),
  ('fratura-fadiga', 'Fratura e fadiga', 'Propriedades mecânicas II', 3),
  ('termicas', 'Propriedades térmicas (capacidade, condução, dilatação)', 'Térmicas e ópticas', 4),
  ('opticas', 'Propriedades ópticas (fóton, cor, transparência)', 'Térmicas e ópticas', 5),
  ('corrosao-eletroquimica', 'Corrosão eletroquímica (ânodo, cátodo, pilha)', 'Degradação', 6),
  ('formas-corrosao', 'Formas de corrosão (CST, pite, galvânica…)', 'Degradação', 7),
  ('desgaste', 'Desgaste (abrasão, erosão, cavitação)', 'Degradação', 8),
  ('degradacao-polimeros', 'Degradação de polímeros', 'Degradação', 9),
  ('ashby', 'Diagramas de Ashby e índices de mérito', 'Seleção de materiais', 10),
  ('ciclo-vida', 'Ciclo de vida e energia incorporada', 'Seleção de materiais', 11)
) as t (slug, name, group_name, position);
insert into public.fuja_patterns (subject_slug, exam, code, name, recognize, method, position)
select 'materiais', 'p3', code, name, recognize, method, position from (values
  ('P-DEF', 'Mecanismo pela definição', '"O desgaste por X é provocado:" ou "para que ocorra corrosão é necessário:". As alternativas erradas são definições certas de outros mecanismos.', 'Antes de ler as alternativas, diga a definição de cabeça. Depois dê nome a cada alternativa (abrasão, erosão, cavitação, passivação…) e fique com a que bate. Desconfie de "somente" e "sempre".', 1),
  ('P-AFIRM', 'Julgar afirmações I, II, III', 'Três afirmações numeradas e alternativas do tipo "apenas I e III são verdadeiras".', 'Julgue cada afirmação sozinha, marque V ou F ao lado. Comece pela que você tem mais certeza: uma única F já elimina metade das alternativas. Só no fim leia as alternativas.', 2),
  ('P-INCORRETA', 'Achar a alternativa incorreta', 'O enunciado pede a incorreta (às vezes sublinhado).', 'Sublinhe "incorreta". Marque V/F em cada alternativa e procure a única F. Absolutos ("sempre", "deve", "nunca") são os primeiros suspeitos.', 3),
  ('P-CHARPY', 'Ler curva de impacto × temperatura', 'Gráfico de energia absorvida (J) contra temperatura, várias curvas de materiais.', 'A transição dúctil-frágil é onde a curva sobe forte (meio da subida, entre os patamares). Para "mais frágil/mais dúctil à temperatura ambiente", leia as curvas em 20–25 °C. Curva quase plana (ex.: alumínio, CFC) = sem transição.', 4),
  ('P-ASHBY', 'Ler diagrama de Ashby', 'Mapa log-log com bolhas de materiais (ex.: resistência × custo por volume) e linhas tracejadas de projeto.', 'Eixos em escala log: cada divisão é ×10. Leia o centro de cada bolha nos dois eixos. Razão parecida = bolhas na mesma linha de inclinação 1. "Ordens de grandeza" = conte divisões. Compare uma frase da alternativa de cada vez.', 5),
  ('P-FLUENCIA-VIDA', 'Vida em fluência no estágio II', 'Comprimento inicial, comprimento limite e taxa de deformação constante (estágio II, em s⁻¹).', 'Δε = (L_lim − L0)/L0. Tempo t = Δε / (dε/dt). Converta segundos para a unidade das alternativas com o dado da prova.', 6),
  ('P-FOTON', 'Energia e frequência do fóton', 'Comprimento de onda em nm e constantes h e c dados; pergunta energia, frequência ou cor.', 'E = hc/λ e ν = c/λ: λ menor = mais energia e mais frequência. hc ≈ 1240 eV·nm. Visível: 400 nm (violeta, ≈ 3,1 eV) a 700 nm (vermelho, ≈ 1,8 eV).', 7)
) as p (code, name, recognize, method, position);
insert into public.fuja_papers (id, subject_slug, exam, year, duration_min, complementary, statement_path, solution_path, position)
select id, 'materiais', 'p3', year::smallint, duration_min::smallint, complementary, statement_path, solution_path, position from (values
  ('PMT3100-antigas-P3', null, null, false, 'materiais/p3/PMT3100-antigas-P3_enunciado.pdf', 'materiais/p3/PMT3100-antigas-P3_resolucao.pdf', 1)
) as p (id, year, duration_min, complementary, statement_path, solution_path, position);
insert into public.fuja_questions (id, paper_id, number, points, summary, topics, patterns, statement_page, solution_page, voided) values
  ('PMT3100-antigas-P3-Q1', 'PMT3100-antigas-P3', 1, 1, 'O que provoca o desgaste por abrasão.', '{desgaste}', '{P-DEF}', 1, 1, false),
  ('PMT3100-antigas-P3-Q2', 'PMT3100-antigas-P3', 2, 1, 'Condição necessária para a corrosão de um metal em meio aquoso condutor.', '{corrosao-eletroquimica}', '{P-DEF}', 1, 2, false),
  ('PMT3100-antigas-P3-Q3', 'PMT3100-antigas-P3', 3, 1, 'V ou F: cavitação, corrosão sob tensão e degradação de polímeros.', '{desgaste,formas-corrosao,degradacao-polimeros}', '{P-AFIRM,P-DEF}', 1, 2, false),
  ('PMT3100-antigas-P3-Q4', 'PMT3100-antigas-P3', 4, 1, 'V ou F: efeito da temperatura, da tensão e da estrutura cristalina na resistência à fluência.', '{fluencia}', '{P-AFIRM}', 2, 3, false),
  ('PMT3100-antigas-P3-Q5', 'PMT3100-antigas-P3', 5, 1, 'Energia incorporada e emissão de CO₂: achar a afirmação incorreta.', '{ciclo-vida}', '{P-INCORRETA}', 2, 4, false),
  ('PMT3100-antigas-P3-Q6', 'PMT3100-antigas-P3', 6, 1, 'Diagrama de Ashby resistência × custo por volume: qual comparação é verdadeira.', '{ashby}', '{P-ASHBY}', 2, 5, false),
  ('PMT3100-antigas-P3-Q7', 'PMT3100-antigas-P3', 7, 1, 'Curvas Charpy de quatro materiais: achar a afirmação incorreta sobre transição dúctil-frágil.', '{impacto-transicao}', '{P-CHARPY,P-INCORRETA}', 3, 6, false),
  ('PMT3100-antigas-P3-Q8', 'PMT3100-antigas-P3', 8, 1, 'Peça de 10,0 cm que pode chegar a 10,1 cm com taxa de fluência de 10⁻⁹ s⁻¹: tempo de vida.', '{fluencia}', '{P-FLUENCIA-VIDA}', 4, 8, false),
  ('PMT3100-antigas-P3-Q9', 'PMT3100-antigas-P3', 9, 1, 'V ou F: poros e condutividade de cerâmicas, capacidade térmica, condução por fônons e elétrons.', '{termicas}', '{P-AFIRM}', 4, 9, false),
  ('PMT3100-antigas-P3-Q10', 'PMT3100-antigas-P3', 10, 1, 'Luz visível de 400 a 700 nm: energia do fóton violeta e comparação com o vermelho.', '{opticas}', '{P-FOTON,P-AFIRM}', 4, 10, false),
  ('PMT3100-antigas-P3-Q11', 'PMT3100-antigas-P3', 11, 1, 'O que provoca o desgaste por cavitação.', '{desgaste}', '{P-DEF}', 5, 11, false);

delete from public.fuja_taxonomies where subject_slug = 'mecanica-1' and exam = 'p2';
insert into public.fuja_taxonomies (subject_slug, exam, draft, summary) values
  ('mecanica-1', 'p2', true, 'Em Mecânica I, o conteúdo da P2 muda de turma para turma (cada engenharia tem um ritmo): nas provas que temos, 2023 e 2024 foram só de cinemática, 2021 juntou cinemática e dinâmica, e 2025 juntou estática e cinemática. Por isso a matéria está organizada por blocos de conteúdo: confira no programa da sua turma quais blocos caem na sua prova.');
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

delete from public.fuja_taxonomies where subject_slug = 'mecanica-1' and exam = 'p3';
insert into public.fuja_taxonomies (subject_slug, exam, draft, summary) values
  ('mecanica-1', 'p3', true, 'A P3 de Mecânica I cobre o fim do programa: propriedades inerciais e dinâmica do corpo rígido. Nas provas que temos, ela é única para todas as turmas (o cabeçalho não indica turma). Os blocos separam as três famílias de questão que se repetem: energia (TEC), TR + TQMA no plano e eixo fixo em 3D.');
insert into public.fuja_topics (subject_slug, exam, slug, name, group_name, position)
select 'mecanica-1', 'p3', slug, name, group_name, position from (values
  ('cm', 'Centro de massa de corpo composto', 'Propriedades inerciais', 1),
  ('inercia-eixo', 'Momento de inércia e Steiner', 'Propriedades inerciais', 2),
  ('produtos-inercia', 'Produtos de inércia e matriz de inércia', 'Propriedades inerciais', 3),
  ('rolamento', 'Rolamento sem escorregamento e CIR', 'Cinemática aplicada', 4),
  ('composicao', 'Referencial móvel e base acelerada', 'Cinemática aplicada', 5),
  ('dcl', 'Diagramas de corpo livre', 'TR e TQMA', 6),
  ('tr', 'Teorema da resultante (TR/TMB) e reações', 'TR e TQMA', 7),
  ('tqma-plano', 'TQMA no plano (polo fixo, baricentro ou acelerado)', 'TR e TQMA', 8),
  ('tqma-3d', 'TQMA em 3D: eixo fixo e reações dinâmicas', 'TR e TQMA', 9),
  ('atrito', 'Atrito limite: rolar sem escorregar', 'TR e TQMA', 10),
  ('tec', 'Trabalho e teorema da energia cinética (TEC)', 'Energia', 11),
  ('derivar-tec', 'Aceleração angular derivando ω²(θ)', 'Energia', 12),
  ('conservacao-qm', 'Conservação da quantidade de movimento', 'Energia', 13),
  ('particula', 'Dinâmica da partícula', 'Partícula', 14)
) as t (slug, name, group_name, position);
insert into public.fuja_patterns (subject_slug, exam, code, name, recognize, method, position)
select 'mecanica-1', 'p3', code, name, recognize, method, position from (values
  ('P-TEC', 'Energia entre duas posições', 'Sistema parte do repouso e pedem T, o trabalho ou ω numa posição genérica ou final; aparecem mola, binário, fio ou peso.', 'T de cada corpo (disco que rola: T = J_CIR·ω²/2; bloco: mv²/2), com tudo escrito em função de uma velocidade só. Liste quem trabalha: peso (mgΔh), mola (k(δ1² − δ2²)/2), binário (M·Δθ, com sinal), fio puxado (F × fio puxado), atrito de quem escorrega. Normal e atrito de rolamento puro não trabalham. ΔT = W.', 1),
  ('P-DERIVA', 'Aceleração angular pela energia', 'Depois de ω(θ) ou ω(x) pela energia, pedem α na mesma posição genérica.', 'α = (1/2)·d(ω²)/dθ, ou derive ω²(x) no tempo e use dx/dt = Rω. Confira com o TQMA no pivô ou no ponto de contato.', 2),
  ('P-EIXO-PLANO', 'Corpo com pivô fixo no plano', 'Barra, peça em T ou barra dobrada articulada num ponto fixo; pedem J_O, α e as reações no pivô.', 'J_O por Steiner trecho a trecho. TQMA no pivô: J_O·α = soma dos momentos (a reação some). Depois a_G = α ∧ (G − O) − ω²(G − O) e TR: m·a_G = forças, que dá as reações.', 3),
  ('P-ROLA-BASE', 'Disco rolando sobre base móvel', 'Disco sobre bloco, plataforma ou base que também se move (com ou sem atrito no chão).', 'Vínculo relativo: a_centro = a_base − α·R (ou ache o ponto travado: fio preso à parede faz desse ponto o CIR). DCL separado, com atrito e normal do contato em pares. TR em cada corpo e TQMA no centro do disco (ou no CIR). Conte equações e incógnitas.', 4),
  ('P-INICIAL', 'Instante logo após soltar ou impor aceleração', '''Parte do repouso'', ''imediatamente após'', ''no instante inicial'', fio que se rompe, plataforma que recebe aceleração.', 'Todas as ω são nulas: some o termo centrípeto, sobram só os termos em α. Use polo acelerado com M_A = m(G − A) ∧ a_A + J_A·α. Sistema linear nas α e nas reações.', 5),
  ('P-EIXO-3D', 'Rotor 3D em eixo fixo com mancais', 'Placa, discos excêntricos ou cilindro com partículas girando em torno de um eixo com articulação e anel; pedem H, produtos de inércia e reações.', 'Base presa ao corpo, polo no eixo. H = [J]ω (com −J_xz, −J_yz fora da diagonal). dH/dt = [J]α + ω ∧ H. Momentos dos mancais e do peso no polo. TR com a_G = α ∧ r − ω²r. Com ω constante sobra só ω ∧ H.', 6),
  ('P-INERCIA', 'Propriedades de corpo composto', 'Pedem G, J_Oz ou produtos de inércia de barras soldadas, placa, cilindro e partículas.', 'G: média ponderada das posições. J_O = soma de (J_G próprio + m·d²) de cada parte. Produtos: J_Oxz = soma de (J_Gxz próprio + m·x·z); por simetria o próprio costuma ser zero. Cuidado com o sinal das coordenadas.', 7),
  ('P-ATRITO', 'Condição de rolar sem escorregar', 'Pedem F máximo, binário máximo ou μ mínimo para haver rolamento puro.', 'Resolva supondo rolamento, ache o atrito necessário F_at e a normal N. Imponha |F_at| ≤ μN e isole o parâmetro pedido.', 8),
  ('P-QM', 'Conservação da quantidade de movimento', 'Conjunto sobre chão liso com forças externas só verticais; pedem quanto a base se desloca.', 'Partindo do repouso, o x do centro de massa do conjunto fica fixo: m1·Δx1 + m2·Δx2 = 0. Escreva o deslocamento do corpo de cima como o da base mais o relativo.', 9),
  ('P-SISTEMA', 'Montar o sistema sem resolver', '''Organize e enumere as equações e liste as incógnitas, não é necessário resolver''.', 'Numere cada equação escalar (TR em x e y, TQMA em z, vínculos), liste as incógnitas e mostre que o número de equações independentes é igual ao de incógnitas.', 10),
  ('P-PARTICULA', 'Dinâmica da partícula', 'Blocos ligados por cabo, anel em arame, caixa em correia: corpos tratados como ponto (só nas provas antigas).', 'DCL de cada bloco, TR com a aceleração comum, atrito cinético μN. Em trajetória curva, componentes tangencial e normal (v²/ρ).', 11)
) as p (code, name, recognize, method, position);
insert into public.fuja_papers (id, subject_slug, exam, year, duration_min, complementary, statement_path, solution_path, position)
select id, 'mecanica-1', 'p3', year::smallint, duration_min::smallint, complementary, statement_path, solution_path, position from (values
  ('PME3100-2025-P3', 2025, null, false, 'mecanica-1/p3/PME3100-2025-P3_enunciado.pdf', 'mecanica-1/p3/PME3100-2025-P3_resolucao.pdf', 1),
  ('PME3100-2024-P3-REOF', 2024, null, false, 'mecanica-1/p3/PME3100-2024-P3-REOF_enunciado.pdf', 'mecanica-1/p3/PME3100-2024-P3-REOF_resolucao.pdf', 2),
  ('PME3100-2024-P3', 2024, null, false, 'mecanica-1/p3/PME3100-2024-P3_enunciado.pdf', 'mecanica-1/p3/PME3100-2024-P3_resolucao.pdf', 3),
  ('PME3100-2023-P3', 2023, 120, false, 'mecanica-1/p3/PME3100-2023-P3_enunciado.pdf', 'mecanica-1/p3/PME3100-2023-P3_resolucao.pdf', 4),
  ('PME3100-2022-P3-REOF', 2022, 110, false, 'mecanica-1/p3/PME3100-2022-P3-REOF_enunciado.pdf', 'mecanica-1/p3/PME3100-2022-P3-REOF_resolucao.pdf', 5)
) as p (id, year, duration_min, complementary, statement_path, solution_path, position);
insert into public.fuja_questions (id, paper_id, number, points, summary, topics, patterns, statement_page, solution_page, voided) values
  ('PME3100-2025-P3-Q1', 'PME3100-2025-P3', 1, 3, 'Bloco com atrito puxado por F, ligado por barra sem massa a um disco que rola: T, trabalho e v_C.', '{inercia-eixo,rolamento,tec}', '{P-TEC}', 1, 1, false),
  ('PME3100-2025-P3-Q2', 'PME3100-2025-P3', 2, 3.5, 'Disco com binário rolando sobre base que desliza com atrito, preso à parede por fio no topo: T, α, a_G e μ mínimo.', '{dcl,rolamento,tqma-plano,tr,atrito}', '{P-ROLA-BASE,P-ATRITO}', 1, 2, false),
  ('PME3100-2025-P3-Q3', 'PME3100-2025-P3', 3, 3.5, 'Barra dobrada em L articulada, com mola até o chão: G, J_Oz, ω e α em θ = 90°, reações em função de ω e α.', '{dcl,cm,inercia-eixo,tec,tqma-plano,tr}', '{P-TEC,P-EIXO-PLANO,P-INERCIA}', 2, 4, false),
  ('PME3100-2024-P3-REOF-Q1', 'PME3100-2024-P3-REOF', 1, 3.5, 'Disco puxado por fio que passa numa polia alta, com mola pré-esticada: ΔT, trabalho e ω final.', '{dcl,rolamento,tec}', '{P-TEC}', 1, 1, false),
  ('PME3100-2024-P3-REOF-Q2', 'PME3100-2024-P3-REOF', 2, 3, 'Cilindro fora do eixo com duas partículas, girando com ω constante: G, J_Oz, J_Oxz, J_Oyz, a_G e TR.', '{dcl,cm,inercia-eixo,produtos-inercia,tqma-3d,tr}', '{P-INERCIA,P-EIXO-3D}', 1, 2, false),
  ('PME3100-2024-P3-REOF-Q3', 'PME3100-2024-P3-REOF', 3, 3.5, 'Barra horizontal articulada no centro de um disco que rola, no instante inicial: α da barra, α do disco e contato.', '{dcl,rolamento,tqma-plano,tr}', '{P-INICIAL}', 2, 4, false),
  ('PME3100-2024-P3-Q1', 'PME3100-2024-P3', 1, 3.5, 'Barra pendurada no centro de um disco sobre plataforma que recebe aceleração: acelerações, TR/TQMA e sistema.', '{dcl,composicao,rolamento,tqma-plano,tr}', '{P-INICIAL,P-ROLA-BASE,P-SISTEMA}', 1, 1, false),
  ('PME3100-2024-P3-Q2', 'PME3100-2024-P3', 2, 3, 'Disco com binário puxando bloco pendurado em mola por fio e polia: J_Cz, T, trabalho e ω(θ).', '{dcl,inercia-eixo,rolamento,tec}', '{P-TEC}', 2, 3, false),
  ('PME3100-2024-P3-Q3', 'PME3100-2024-P3', 3, 3.5, 'Eixo de comando com dois discos excêntricos em mancais, ω constante: G, TR, TQMA em A e produtos de inércia.', '{dcl,cm,produtos-inercia,tqma-3d,tr}', '{P-EIXO-3D,P-SISTEMA,P-INERCIA}', 2, 4, false),
  ('PME3100-2023-P3-Q1', 'PME3100-2023-P3', 1, 3, 'Disco puxado pelo centro rolando sobre bloco móvel sem atrito no chão: α, a_B e F máximo.', '{dcl,rolamento,tr,tqma-plano,atrito}', '{P-ROLA-BASE,P-ATRITO}', 1, 1, false),
  ('PME3100-2023-P3-Q2', 'PME3100-2023-P3', 2, 3.5, 'Barra soldada a disco articulado no centro, solta da horizontal: J_Oz, ω(θ), α(θ), a_G e reações.', '{inercia-eixo,cm,tec,derivar-tec,tr}', '{P-TEC,P-DERIVA,P-EIXO-PLANO}', 1, 3, false),
  ('PME3100-2023-P3-Q3', 'PME3100-2023-P3', 3, 3.5, 'Placa quadrada girando em torno de um lado prolongado (satélite): H_D, J_Dy e J_Dxy, reações em A e E.', '{dcl,produtos-inercia,tqma-3d,tr,cm}', '{P-EIXO-3D,P-INERCIA}', 2, 4, false),
  ('PME3100-2022-P3-REOF-Q1', 'PME3100-2022-P3-REOF', 1, 3.5, 'Peça em T articulada, puxada por cabo: J_Oz, aceleração angular e reações no pivô.', '{dcl,inercia-eixo,cm,tqma-plano,tr}', '{P-EIXO-PLANO}', 1, 1, false),
  ('PME3100-2022-P3-REOF-Q2', 'PME3100-2022-P3-REOF', 2, 3, 'Cilindro rolando dentro da cavidade de um bloco livre sobre chão liso: deslocamento máximo do bloco.', '{dcl,conservacao-qm,rolamento}', '{P-QM}', 1, 3, false),
  ('PME3100-2022-P3-REOF-Q3', 'PME3100-2022-P3-REOF', 3, 3.5, 'Disco descendo plano inclinado com binário e mola vertical: T, trabalho, ω(x) e α(x).', '{dcl,rolamento,tec,derivar-tec}', '{P-TEC,P-DERIVA}', 2, 4, false);

delete from public.fuja_taxonomies where subject_slug = 'mecanica-fluidos-1' and exam = 'p2';
insert into public.fuja_taxonomies (subject_slug, exam, draft, summary) values
  ('mecanica-fluidos-1', 'p2', true, 'Conteúdo da P2: Bernoulli, leis integrais em volume de controle (massa e energia), perdas de carga e máquinas.');
insert into public.fuja_topics (subject_slug, exam, slug, name, group_name, position)
select 'mecanica-fluidos-1', 'p2', slug, name, group_name, position from (values
  ('bernoulli', 'Equação de Bernoulli', 'Escoamento ideal', 1),
  ('estagnacao-pitot', 'Pressão de estagnação e tubo de Pitot', 'Escoamento ideal', 2),
  ('hidrostatica', 'Hidrostática e manometria', 'Escoamento ideal', 3),
  ('cavitacao', 'Cavitação', 'Escoamento ideal', 4),
  ('continuidade', 'Conservação da massa', 'Leis integrais em VC', 5),
  ('vc-multiplo', 'VC com várias entradas e saídas', 'Leis integrais em VC', 6),
  ('rho-variavel', 'Massa específica variável', 'Leis integrais em VC', 7),
  ('eq-energia', 'Equação da energia', 'Leis integrais em VC', 8),
  ('alfa', 'Coeficiente de energia cinética α', 'Leis integrais em VC', 9),
  ('maquinas', 'Máquinas: potência e rendimento', 'Máquinas', 10),
  ('perda-distribuida', 'Perda de carga distribuída', 'Escoamento em tubos', 11),
  ('perda-componentes', 'Perdas em componentes', 'Escoamento em tubos', 12),
  ('reynolds', 'Número de Reynolds e regime', 'Escoamento em tubos', 13),
  ('fator-atrito', 'Fator de atrito (Moody/Colebrook)', 'Escoamento em tubos', 14),
  ('carga-piezometrica', 'Carga piezométrica', 'Escoamento em tubos', 15)
) as t (slug, name, group_name, position);
insert into public.fuja_patterns (subject_slug, exam, code, name, recognize, method, position)
select 'mecanica-fluidos-1', 'p2', code, name, recognize, method, position from (values
  ('P-JATO', 'Reservatório pressurizado → jato', 'Tanque com ar pressurizado e/ou colunas de líquido, saída por bocal; pedem velocidade de saída ou altura máxima do jato', 'Pressão na superfície (ou na interface) pela hidrostática; Bernoulli dali até a saída do bocal (p = 0) e até o ápice do jato (p = 0, V = 0). Fixe o plano de referência antes de tudo.', 1),
  ('P-PITOT', 'Pitot com manômetro', 'Tubo de Pitot ou tomada de pressão total ligada a manômetro em U', 'p_total − p_estática = ρV²/2; Stevin no manômetro. Mesmo fluido sobre o mercúrio nas duas pernas → (γ_Hg − γ_fluido)·H.', 2),
  ('P-BALANCO', 'Balanço de massa com várias seções', 'Sala, duto ou equipamento com várias entradas/saídas e massas específicas diferentes', 'Σṁ que entra = Σṁ que sai (massa, nunca volume). Converta cada vazão com o ρ local; o sinal do ṁ desconhecido dá o sentido.', 3),
  ('P-POTENCIA', 'Potência de máquina pela equação da energia', 'Pedem potência de bomba, ventilador ou turbina, no fluido, no eixo ou do motor', 'H_saída − H_entrada = H_M − Σperdas; Ẇ_fluido = ṁ·g·H_M = γ·Q·H_M; bomba/ventilador: Ẇ_eixo = Ẇ_fluido/η; turbina: Ẇ_eixo = η·Ẇ_fluido.', 4),
  ('P-TUBO', 'Tubo com perda distribuída', 'Dados D, L, ε e vazão ou velocidade; pedem Δp, pressão necessária, f ou regime', 'V = Q/A → Re → f (64/Re se laminar; Moody/Colebrook se turbulento) → h_f = f(L/D)V²/2g → equação da energia entre as seções.', 5),
  ('P-GRAFICO', 'Perda lida em gráfico de carga piezométrica', 'Gráfico de carga piezométrica × comprimento de um trecho de tubo', 'h_f = queda da reta no trecho pedido (confira a unidade do eixo); isole f em Darcy-Weisbach; confirme o regime com Re.', 6),
  ('P-RADIAL', 'Escoamento radial entre discos', 'Fluido sai radialmente entre placas paralelas; pedem pressão num raio interno ou cavitação', 'Área da seção = 2πrh, então V ∝ 1/r; Bernoulli entre o raio e a saída (p = 0); compare p absoluta com a pressão de vapor.', 7),
  ('P-CICLO', 'Ciclo bomba–turbina', 'Mesma tubulação operando nos dois sentidos (usina reversível, armazenamento)', 'Turbina: H_T = Δz − h_f; bomba: H_B = Δz + h_f; η_global = Ẇ_eixo,T / Ẇ_eixo,B = η_T·η_B·(Δz − h_f)/(Δz + h_f).', 8)
) as p (code, name, recognize, method, position);
insert into public.fuja_papers (id, subject_slug, exam, year, duration_min, complementary, statement_path, solution_path, position)
select id, 'mecanica-fluidos-1', 'p2', year::smallint, duration_min::smallint, complementary, statement_path, solution_path, position from (values
  ('PME3230-2025-P2', 2025, null, false, 'mecanica-fluidos-1/p2/PME3230-2025-P2_enunciado.pdf', 'mecanica-fluidos-1/p2/PME3230-2025-P2_resolucao.pdf', 1),
  ('PME3230-2024-P2', 2024, 120, false, 'mecanica-fluidos-1/p2/PME3230-2024-P2_enunciado.pdf', 'mecanica-fluidos-1/p2/PME3230-2024-P2_resolucao.pdf', 2),
  ('PME3230-2023-P2', 2023, null, false, 'mecanica-fluidos-1/p2/PME3230-2023-P2_enunciado.pdf', 'mecanica-fluidos-1/p2/PME3230-2023-P2_resolucao.pdf', 3),
  ('PME3230-2019-P2', 2019, null, false, 'mecanica-fluidos-1/p2/PME3230-2019-P2_enunciado.pdf', 'mecanica-fluidos-1/p2/PME3230-2019-P2_resolucao.pdf', 4)
) as p (id, year, duration_min, complementary, statement_path, solution_path, position);
insert into public.fuja_questions (id, paper_id, number, points, summary, topics, patterns, statement_page, solution_page, voided) values
  ('PME3230-2025-P2-Q1', 'PME3230-2025-P2', 1, 3, 'Reservatório fechado com ar (100 kPa), 4 m de óleo e 1 m de água alimenta jato vertical; pede croqui com hipóteses, pressão na interface óleo-água, altura do jato e velocidade no bocal.', '{hidrostatica,bernoulli}', '{P-JATO}', 1, 1, false),
  ('PME3230-2025-P2-Q2', 'PME3230-2025-P2', 2, 3.5, 'Equipamento de tratamento de ar (filtro, TC−, ventilador, TC+) com ρ variando; pede vazões, velocidades, perdas 0,35V² e potência do ventilador com e sem o resfriamento.', '{continuidade,rho-variavel,perda-componentes,eq-energia,maquinas}', '{P-POTENCIA,P-BALANCO}', 1, 3, false),
  ('PME3230-2025-P2-Q3', 'PME3230-2025-P2', 3, 3.5, 'Usina hidrelétrica reversível: 500 m de desnível, conduto de 7 km e 914 mm; pede h_f, potência no eixo como turbina e como bomba, pressão antes da máquina e rendimento global do ciclo.', '{perda-distribuida,reynolds,fator-atrito,maquinas,alfa,eq-energia}', '{P-CICLO,P-TUBO}', 2, 5, false),
  ('PME3230-2024-P2-Q1', 'PME3230-2024-P2', 1, 3.5, 'Tanque de 75 cm enchido pela diferença de vazão de uma tubulação (2,5 → 1,9 m/s, d = 12 cm); reservatórios A e B em cascata com jatos livres: croqui, hipóteses e altura h_A.', '{continuidade,bernoulli}', '{P-BALANCO,P-JATO}', 1, 1, false),
  ('PME3230-2024-P2-Q2', 'PME3230-2024-P2', 2, 3, 'Redução de 100 para 50 mm com Pitot em 1 e tomada estática em 2 ligados a um manômetro de 80 mm (fluido de 780 kg/m³); pede V₁, vazão mássica e o que mede um Pitot estático.', '{estagnacao-pitot,hidrostatica,bernoulli,continuidade}', '{P-PITOT}', 2, 3, false),
  ('PME3230-2024-P2-Q3', 'PME3230-2024-P2', 3, 3.5, 'Óleo em tubo de aço galvanizado (D = 40 mm, L = 50 m, Q = 1,5 L/s): Δp e potência; quantos tubos em paralelo para ficar laminar e a nova Δp e economia de potência.', '{perda-distribuida,reynolds,fator-atrito,maquinas}', '{P-TUBO}', 3, 5, false),
  ('PME3230-2023-P2-Q1', 'PME3230-2023-P2', 1, 3, 'Reservatório hidropneumático (ar a 2 atm + 20 m de água) alimenta jato vertical; pede altura máxima, velocidade no bocal e leitura H de manômetro de Hg ligado a um Pitot.', '{bernoulli,estagnacao-pitot,hidrostatica}', '{P-JATO,P-PITOT}', 1, 1, false),
  ('PME3230-2023-P2-Q2', 'PME3230-2023-P2', 2, 3.5, 'Sala de máquinas com insuflação (90 L/s a 1,2 kg/m³), radiador e exaustão (100 L/s a 0,83 kg/m³); pede vazão e sentido na veneziana, potência do ventilador e nova vazão de exaustão.', '{continuidade,vc-multiplo,rho-variavel,eq-energia,maquinas}', '{P-BALANCO,P-POTENCIA}', 2, 3, false),
  ('PME3230-2023-P2-Q3', 'PME3230-2023-P2', 3, 3.5, 'Perda distribuída lida em gráficos de carga piezométrica em tubo de 25 mm, antes e depois de anos de uso; pede h_f, Δp, f, regime e se uma bomba de 10 W basta para 122 L/min.', '{carga-piezometrica,perda-distribuida,reynolds,fator-atrito,maquinas}', '{P-GRAFICO,P-TUBO}', 3, 5, false),
  ('PME3230-2019-P2-Q1', 'PME3230-2019-P2', 1, 3, 'Reservatório ligado por tubo de 80 mm e 60 m a um bocal de 35 mm; pede a pressão efetiva no reservatório para o jato sair a 1 m/s.', '{perda-distribuida,reynolds,fator-atrito,continuidade,eq-energia,alfa}', '{P-TUBO}', 1, 1, false),
  ('PME3230-2019-P2-Q2', 'PME3230-2019-P2', 2, 3.5, 'Água sai radialmente entre dois discos paralelos (h = 1,5 mm) alimentados por reservatório com 1 m de coluna; pede velocidade de saída, vazão, pressão no raio r_c e se cavita.', '{continuidade,bernoulli,cavitacao}', '{P-RADIAL}', 1, 2, false),
  ('PME3230-2019-P2-Q3', 'PME3230-2019-P2', 3, 3.5, 'Sistema de ataque a incêndio: bomba recalca de reservatório para tanque pressurizado a 827 kPa que alimenta um jato; pede V₄, vazão, cota z₀ e potência do motor (item d ilegível no scan).', '{eq-energia,maquinas,continuidade}', '{P-POTENCIA}', 2, 4, false);

delete from public.fuja_taxonomies where subject_slug = 'mecanica-fluidos-1' and exam = 'p3';
insert into public.fuja_taxonomies (subject_slug, exam, draft, summary) values
  ('mecanica-fluidos-1', 'p3', true, 'Toda P3 de Mecânica dos Fluidos I que temos (2016–2019 e 2023–2025) tem a mesma cara: uma questão de quantidade de movimento num volume de controle, uma de escoamento laminar resolvido por Navier-Stokes e uma de instalação com bomba (perdas, curva do sistema, rotor). Os três blocos são essas três famílias.');
insert into public.fuja_topics (subject_slug, exam, slug, name, group_name, position)
select 'mecanica-fluidos-1', 'p3', slug, name, group_name, position from (values
  ('continuidade', 'Conservação da massa no VC', 'Volume de controle', 1),
  ('qm-vc', 'Quantidade de movimento no VC: forças de jato e reações', 'Volume de controle', 2),
  ('vc-movel', 'VC móvel e velocidade relativa', 'Volume de controle', 3),
  ('eq-energia', 'Equação da energia e Bernoulli', 'Volume de controle', 4),
  ('continuidade-dif', 'Continuidade na forma diferencial', 'Formas diferenciais', 5),
  ('campo-velocidades', 'Campo de velocidades: permanente e incompressível', 'Formas diferenciais', 6),
  ('navier-stokes', 'Navier-Stokes: hipóteses e simplificação', 'Formas diferenciais', 7),
  ('perfil-laminar', 'Perfis laminares: Couette, Poiseuille e filme', 'Formas diferenciais', 8),
  ('contorno-interface', 'Condições de contorno: parede, interface e superfície livre', 'Formas diferenciais', 9),
  ('tensao-vazao', 'Tensão na parede e vazão a partir do perfil', 'Formas diferenciais', 10),
  ('perda-distribuida', 'Perda distribuída e fator de atrito (Moody/Colebrook)', 'Tubulações e máquinas', 11),
  ('perda-componentes', 'Perdas em componentes (K)', 'Tubulações e máquinas', 12),
  ('curva-sistema', 'Curva do sistema e ponto de operação', 'Tubulações e máquinas', 13),
  ('maquinas', 'Bomba: carga, potência e rendimento', 'Tubulações e máquinas', 14),
  ('selecao-bomba', 'Seleção de rotor ou diâmetro em curva de fabricante', 'Tubulações e máquinas', 15),
  ('cavitacao', 'Cavitação e NPSH', 'Tubulações e máquinas', 16)
) as t (slug, name, group_name, position);
insert into public.fuja_patterns (subject_slug, exam, code, name, recognize, method, position)
select 'mecanica-fluidos-1', 'p3', code, name, recognize, method, position from (values
  ('P-JATO-MOVEL', 'Jato ou pá em movimento', 'Disco, calota, pá ou veículo que anda com velocidade constante e recebe um jato ou recolhe água.', 'VC preso ao corpo (referencial inercial, regime permanente). Velocidade relativa V_rel = V − U (ou V + U em contracorrente). Vazão que entra no VC = ρ·V_rel·A. Sem atrito, |V_rel| se conserva até a saída. QM: R = Σṁ·v_saída − Σṁ·v_entrada, com velocidades relativas e o ângulo de saída.', 1),
  ('P-QM-DUTO', 'Força num duto, curva ou turbina', 'Cotovelo, trecho curvo, turbina ou tanque com várias entradas e saídas; pedem a força sobre o equipamento.', 'Massa: Σṁ entra = Σṁ sai (inclua combustível, ramais). Energia para achar velocidades e pressões que faltam. QM por componente: R + Σ p·A·(−n) + G = Σṁ·v_s − Σṁ·v_e. A força no equipamento é −R. Pressão efetiva nula em jatos livres.', 2),
  ('P-FILME', 'Filme escorrendo por gravidade', 'Fluido (ou dois) descendo plano inclinado, parede vertical ou eixo; superfície livre em contato com o ar.', 'Hipóteses: permanente, incompressível, laminar, plenamente desenvolvido, u = u(y). NS em x: 0 = ρg·senα + μ·u''''. Integre duas vezes. Condições: u = 0 na parede, du/dy = 0 na superfície livre, u e τ contínuos na interface. Vazão q = ∫u dy.', 3),
  ('P-COUETTE', 'Placas paralelas com placa móvel', 'Placa superior (ou as duas) se move, gradiente de pressão nulo; pode haver duas camadas de fluidos.', 'NS em x: u'''' = 0, perfil linear e τ constante. Uma camada: u = U·y/h. Duas camadas: velocidade V na interface, τ1 = τ2 ⇒ μ1(U − V) = μ2·V. Com gravidade em y, só a pressão vira hidrostática.', 4),
  ('P-POISEUILLE', 'Canal com gradiente de pressão', 'Canal ou tubo com paredes paradas, escoamento plenamente desenvolvido; pedem ∂p/∂x, perfil e tensão.', 'Continuidade: ∂u/∂x = 0. NS em y: ∂p/∂y = −ρg. NS em x: dp/dx = μ·u'''' = constante. u = (dp/dx)·y²/(2μ) + C1·y + C2, com u = 0 na parede e du/dy = 0 no centro. τ_parede = μ·du/dy na parede.', 5),
  ('P-NS-SIMPL', 'Justificar as simplificações', '''Explicite as hipóteses'', ''mostre que'', ''a solução geral com constantes a determinar''.', 'Escreva continuidade e NS completos do formulário e risque termo a termo: ∂/∂t = 0 (permanente), v = w = 0, ∂u/∂x = 0 (continuidade), g na direção certa. Diga a frase de cada risco: ela vale ponto.', 6),
  ('P-CAMPO', 'Campo de velocidades dado', 'v = f(x, y) explícito; pedem se é permanente, incompressível, ou ∂ρ/∂x num ponto (só nas antigas).', 'Permanente: v não depende de t. Incompressível: ∇·v = 0. Se não for, use a continuidade com ρ: ∂ρ/∂t + ∇·(ρv) = 0 e substitua os dados do ponto.', 7),
  ('P-INSTALACAO', 'Carga e potência da bomba', 'Instalação entre reservatórios (ou até um ponto com pressão dada) com vazão conhecida; pedem perdas, H da bomba e potência.', 'V em cada diâmetro, Re e ε/D, f por Colebrook ou Moody (ou f dado). Some f·L/D·V²/2g de cada trecho e K·V²/2g de cada singularidade com a velocidade do seu trecho. Energia: H_B = Δz + Δ(p/γ) + Δ(V²/2g) + Σperdas. Potência ao fluido γQH_B; no motor, divida por η.', 8),
  ('P-PONTO-OP', 'Curva do sistema e ponto de operação', 'Bomba dada por h_b(Q) ou gráfico; pedem a curva do sistema e a vazão de operação.', 'h_sistema = Δz + k·Q², com k = Σ(f·L/D + ΣK)·8/(gπ²D⁴) por trecho (inclua α·V²/2g na saída quando for o caso). Suponha f rugoso ou chute f, iguale a h_b(Q), resolva Q e confira Re e f; itere se precisar.', 9),
  ('P-SELECAO', 'Escolher rotor ou diâmetro', 'Gráfico de fabricante com várias curvas (Ø do rotor) e isolinhas de rendimento, ou tabela de diâmetros comerciais.', 'Calcule o ponto pedido (Q, H). No gráfico, ache a menor curva que passa acima do ponto. Leia η na região. A válvula absorve a sobra de carga. Potência consumida = γ·Q·H_bomba/η.', 10),
  ('P-CAVITACAO', 'Cavitação na entrada da bomba', 'Pedem a pressão na entrada da bomba, NPSH disponível ou a altura máxima de sucção (só nas antigas).', 'Energia da superfície livre até a entrada da bomba: p_e/γ = p_atm/γ − z_e − V²/2g − perdas na sucção. NPSH_d = (p_e − p_v)/γ + V²/2g. Não cavita se NPSH_d > NPSH_r (lido no gráfico).', 11)
) as p (code, name, recognize, method, position);
insert into public.fuja_papers (id, subject_slug, exam, year, duration_min, complementary, statement_path, solution_path, position)
select id, 'mecanica-fluidos-1', 'p3', year::smallint, duration_min::smallint, complementary, statement_path, solution_path, position from (values
  ('PME3230-2025-P3', 2025, 120, false, 'mecanica-fluidos-1/p3/PME3230-2025-P3_enunciado.pdf', 'mecanica-fluidos-1/p3/PME3230-2025-P3_resolucao.pdf', 1),
  ('PME3230-2024-P3', 2024, null, false, 'mecanica-fluidos-1/p3/PME3230-2024-P3_enunciado.pdf', 'mecanica-fluidos-1/p3/PME3230-2024-P3_resolucao.pdf', 2),
  ('PME3230-2023-P3', 2023, null, false, 'mecanica-fluidos-1/p3/PME3230-2023-P3_enunciado.pdf', 'mecanica-fluidos-1/p3/PME3230-2023-P3_resolucao.pdf', 3)
) as p (id, year, duration_min, complementary, statement_path, solution_path, position);
insert into public.fuja_questions (id, paper_id, number, points, summary, topics, patterns, statement_page, solution_page, voided) values
  ('PME3230-2025-P3-Q1', 'PME3230-2025-P3', 1, 3.5, 'Veículo com pá em U recolhendo uma lâmina d''água: vazão, força de arrasto e nova força com a água em contracorrente.', '{qm-vc,vc-movel,continuidade}', '{P-JATO-MOVEL,P-QM-DUTO}', 1, 1, false),
  ('PME3230-2025-P3-Q2', 'PME3230-2025-P3', 2, 3, 'Couette com dois fluidos imiscíveis entre placas: tensão constante, perfis lineares e velocidade na interface.', '{navier-stokes,perfil-laminar,contorno-interface,tensao-vazao}', '{P-COUETTE,P-NS-SIMPL}', 1, 2, false),
  ('PME3230-2025-P3-Q3', 'PME3230-2025-P3', 3, 3.5, 'Irrigação com trecho de 50 mm e de 25 mm (aço envelhecido): curva do sistema, vazão de operação e nova curva com tudo em 50 mm.', '{perda-distribuida,perda-componentes,curva-sistema,maquinas}', '{P-PONTO-OP,P-INSTALACAO}', 2, 4, false),
  ('PME3230-2024-P3-Q1', 'PME3230-2024-P3', 1, 3, 'Turbina de avião com ar e combustível entrando: vazão de saída e força propulsora pela QM no VC.', '{qm-vc,continuidade}', '{P-QM-DUTO}', 1, 1, false),
  ('PME3230-2024-P3-Q2', 'PME3230-2024-P3', 2, 3.5, 'Canal plano com escoamento plenamente desenvolvido: continuidade, NS em x e y, perfil parabólico e tensão na parede.', '{continuidade-dif,navier-stokes,perfil-laminar,tensao-vazao}', '{P-POISEUILLE,P-NS-SIMPL}', 1, 2, false),
  ('PME3230-2024-P3-Q3', 'PME3230-2024-P3', 3, 3.5, 'Captação de lago com filtro, válvula globo e 200 kPa na chegada: potência da bomba (Colebrook) e escolha do rotor no gráfico.', '{perda-distribuida,perda-componentes,eq-energia,maquinas,selecao-bomba}', '{P-SELECAO,P-INSTALACAO}', 2, 4, false),
  ('PME3230-2023-P3-Q1', 'PME3230-2023-P3', 1, 3, 'Jato contra calota hemisférica que se afasta: vazão no VC móvel, força horizontal e espessura da lâmina.', '{qm-vc,vc-movel,continuidade}', '{P-JATO-MOVEL,P-QM-DUTO}', 1, 1, false),
  ('PME3230-2023-P3-Q2', 'PME3230-2023-P3', 2, 3.5, 'Dois fluidos imiscíveis descendo um plano inclinado: perfil geral por NS, perfis de cada camada e vazões por unidade de largura.', '{navier-stokes,perfil-laminar,contorno-interface,tensao-vazao}', '{P-FILME,P-NS-SIMPL}', 1, 2, false),
  ('PME3230-2023-P3-Q3', 'PME3230-2023-P3', 3, 3.5, 'Instalação entre dois reservatórios com bomba: perdas singulares e distribuídas, ponto de funcionamento e potência no motor.', '{perda-distribuida,perda-componentes,eq-energia,maquinas}', '{P-INSTALACAO}', 2, 4, false);

delete from public.fuja_taxonomies where subject_slug = 'resistencia-materiais-1' and exam = 'p3';
insert into public.fuja_taxonomies (subject_slug, exam, draft, summary) values
  ('resistencia-materiais-1', 'p3', true, 'A P3 de Resistência dos Materiais I cobre o fim do programa: tensões de cisalhamento na flexão (seções delgadas), deslocamentos (linha elástica e superposição) e estruturas hiperestáticas pelo método dos esforços. Os blocos seguem essas três famílias.');
insert into public.fuja_topics (subject_slug, exam, slug, name, group_name, position)
select 'resistencia-materiais-1', 'p3', slug, name, group_name, position from (values
  ('inercia', 'Momento de inércia e momento estático S*', 'Tensões na flexão', 1),
  ('tau-flexao', 'Tensão de cisalhamento na flexão (V·S*/(b·I))', 'Tensões na flexão', 2),
  ('secao-delgada', 'Seção delgada: fluxo, cortes simétricos e sentido pelo elemento dx', 'Tensões na flexão', 3),
  ('tensao-normal', 'Tensão normal e resultante numa região da seção', 'Tensões na flexão', 4),
  ('linha-elastica', 'Integração da linha elástica', 'Deslocamentos', 5),
  ('inercia-variavel', 'Rigidez variável EI(x)', 'Deslocamentos', 6),
  ('superposicao', 'Superposição com o formulário de tramos e balanços', 'Deslocamentos', 7),
  ('portico-desl', 'Deslocamento de ponto em pórtico isostático', 'Deslocamentos', 8),
  ('rotula', 'Rótulas, barras rígidas e giro de corpo rígido', 'Deslocamentos', 9),
  ('reciprocidade', 'Linearidade e reciprocidade entre vinculações', 'Deslocamentos', 10),
  ('viga-continua', 'Viga contínua por tramos biapoiados', 'Hiperestáticas', 11),
  ('hiper-portico', 'Pórtico hiperestático pelo método dos esforços', 'Hiperestáticas', 12),
  ('tirante', 'Tirante: rigidez EA e variação de temperatura', 'Hiperestáticas', 13),
  ('simetria', 'Simetria e antissimetria', 'Hiperestáticas', 14),
  ('diagramas', 'Diagramas de M e V e deformada', 'Hiperestáticas', 15),
  ('recalque', 'Recalque de apoio e mola', 'Hiperestáticas', 16)
) as t (slug, name, group_name, position);
insert into public.fuja_patterns (subject_slug, exam, code, name, recognize, method, position)
select 'resistencia-materiais-1', 'p3', code, name, recognize, method, position from (values
  ('P-TAU-DELGADA', 'Tensão de cisalhamento em seção delgada', 'Seção de chapas de espessura δ (caixão, perfis com cortes, diagonais) e pedem τ em pontos M e N ''no trecho mais solicitado por cortante'', com direção e sentido.', '1) Reações e diagrama de V: escolha o trecho de maior |V|. 2) Isole a parte da seção entre o ponto e uma borda livre; se a seção é fechada e simétrica, corte em dois pontos simétricos. 3) S* = Σ área × distância à linha neutra. 4) τ = V·S*/(b·I), com b = soma das espessuras cortadas. 5) Sentido: a força normal N* = M·S*/I da parte isolada cresce para o lado em que M cresce; o cisalhamento no corte equilibra essa diferença.', 1),
  ('P-RESULTANTE', 'Resultante das tensões normais numa região', 'Área escurecida numa seção e pedem a resultante das tensões normais na seção de momento máximo.', 'R = M·S*/I, com S* o momento estático da região em relação à linha neutra. Confira integrando σ = M·z/I (triângulo na alma, retângulo na mesa).', 2),
  ('P-LE-INTEGRA', 'Integrar a linha elástica', 'Pedem a equação da linha elástica, a rotação ou a flecha num ponto, ou há I(x) variável.', 'M(x) por trecho; v'''' = −M/(E·I(x)); integre duas vezes; condições de contorno (apoio: v = 0; engaste: v = v'' = 0) e de continuidade (v e v'' iguais nos dois lados de cada ponto de troca).', 3),
  ('P-DESL-PORTICO', 'Deslocamento de ponto em pórtico isostático', 'Pórtico em L, Z ou T, com barra rígida, rótula ou balanço; pedem u ou w de um ponto ou a rotação de outro.', 'Reações primeiro. Depois some casos: em cada um, uma barra flete e as outras andam como corpo rígido. Use o formulário (balanço: PL³/3EI, PL²/2EI, ML²/2EI, ML/EI; tramo biapoiado: ML/3EI e ML/6EI). Giro θ numa base leva um ponto a distância d de θ·d, perpendicular à linha que os une.', 4),
  ('P-BETTI', 'Usar um deslocamento dado em outra vinculação', '''Conhecido o deslocamento w_C da fig. (1), determinar u_A da fig. (2)'', com rigidezes diferentes ou não dadas.', 'Mostre que os esforços internos das duas figuras são proporcionais (mesma estrutura, outro apoio); escale o deslocamento dado pela linearidade; corrija com um giro de corpo rígido que respeite os apoios da fig. (2). Alternativa: teorema de Betti com as reações.', 5),
  ('P-VIGA-CONT', 'Viga contínua por tramos biapoiados', 'Viga sobre vários apoios, com ''resolver dividindo a barra em tramos biapoiados, obrigatoriamente''; pedem o diagrama de M (e às vezes de V).', 'Incógnitas = momentos nos apoios internos. Em cada apoio, θ_esquerda = θ_direita, com o formulário do tramo biapoiado (ML/3EI na ponta do momento, ML/6EI na oposta, PL²/16EI para P no meio, Mℓ/24EI para momento no meio). Resolva o sistema e monte o diagrama: retas entre apoios e cargas, salto igual a cada momento aplicado.', 6),
  ('P-PORTICO-HIPER', 'Pórtico hiperestático pelo método dos esforços', 'Pórtico com engastes ou apoios a mais; pedem o diagrama de M ou uma reação.', 'Grau de hiperestaticidade; libere vínculos e chame as forças de X, Y; calcule os deslocamentos nos vínculos liberados por superposição; imponha compatibilidade (deslocamento = 0 ou igual ao imposto); resolva e monte os diagramas.', 7),
  ('P-TIRANTE', 'Tirante com temperatura ou rigidez EA', 'Tirante (barra só com normal), dado EA = k·EI/a² ou a/EA = …, e aquecimento ou resfriamento ΔT.', 'Incógnita N no tirante. Deslocamento do ponto de ligação na estrutura sob N (por superposição) = variação de comprimento do tirante: ΔL = N·L/(EA) + α·ΔT·L, com o sinal certo (resfriamento encurta).', 8),
  ('P-SIMETRIA', 'Reduzir pela simetria ou antissimetria', 'Estrutura simétrica; cargas espelhadas (simetria) ou com mesmo sentido de giro nos dois lados (antissimetria); às vezes ''considerando a antissimetria do carregamento''.', 'Simetria: no eixo, θ = 0 e cortante nula (engaste deslizante). Antissimetria: no eixo, v = 0, M = 0 e N = 0 (só a cortante). Barra sobre o eixo: divida a rigidez por 2. Resolva meia (ou um quarto da) estrutura e espelhe.', 9)
) as p (code, name, recognize, method, position);
insert into public.fuja_papers (id, subject_slug, exam, year, duration_min, complementary, statement_path, solution_path, position)
select id, 'resistencia-materiais-1', 'p3', year::smallint, duration_min::smallint, complementary, statement_path, solution_path, position from (values
  ('PEF3201-2026-P3', 2026, null, false, 'resistencia-materiais-1/p3/PEF3201-2026-P3_enunciado.pdf', 'resistencia-materiais-1/p3/PEF3201-2026-P3_resolucao.pdf', 1),
  ('PEF3201-2025-P3', 2025, null, false, 'resistencia-materiais-1/p3/PEF3201-2025-P3_enunciado.pdf', 'resistencia-materiais-1/p3/PEF3201-2025-P3_resolucao.pdf', 2),
  ('PEF3201-2024-P3-2SEM', 2024, null, false, 'resistencia-materiais-1/p3/PEF3201-2024-P3-2SEM_enunciado.pdf', 'resistencia-materiais-1/p3/PEF3201-2024-P3-2SEM_resolucao.pdf', 3),
  ('PEF3201-2024-P3', 2024, null, false, 'resistencia-materiais-1/p3/PEF3201-2024-P3_enunciado.pdf', 'resistencia-materiais-1/p3/PEF3201-2024-P3_resolucao.pdf', 4),
  ('PEF3201-2023-P3', 2023, null, false, 'resistencia-materiais-1/p3/PEF3201-2023-P3_enunciado.pdf', 'resistencia-materiais-1/p3/PEF3201-2023-P3_resolucao.pdf', 5)
) as p (id, year, duration_min, complementary, statement_path, solution_path, position);
insert into public.fuja_questions (id, paper_id, number, points, summary, topics, patterns, statement_page, solution_page, voided) values
  ('PEF3201-2026-P3-Q2', 'PEF3201-2026-P3', 2, 3.5, 'Viga contínua de dois tramos com momentos M0 no meio do 1º tramo e no apoio B: diagramas de M e V.', '{viga-continua,diagramas,superposicao}', '{P-VIGA-CONT}', 1, 1, false),
  ('PEF3201-2025-P3-Q1', 'PEF3201-2025-P3', 1, 3, 'Pórtico isostático com coluna, braço e viga 2EI: deslocamento horizontal de D e rotação de E por superposição.', '{portico-desl,superposicao,rotula}', '{P-DESL-PORTICO}', 1, 1, false),
  ('PEF3201-2025-P3-Q3', 'PEF3201-2025-P3', 3, 3.5, 'Pórtico engastado com carga distribuída horizontal nas duas colunas: diagrama de M por antissimetria e deformada.', '{hiper-portico,simetria,diagramas,superposicao}', '{P-PORTICO-HIPER,P-SIMETRIA}', 1, 2, false),
  ('PEF3201-2024-P3-2SEM-Q3', 'PEF3201-2024-P3-2SEM', 3, 3.5, 'Pórtico duplamente simétrico com rótulas no meio das colunas e momentos M* nos nós: diagrama de M com X e Y.', '{hiper-portico,simetria,rotula,diagramas,superposicao}', '{P-SIMETRIA,P-PORTICO-HIPER}', 1, 1, false),
  ('PEF3201-2024-P3-Q1', 'PEF3201-2024-P3', 1, 3.5, 'Corpo em Z com barra rígida, apoiado em A e ligado por rótula a um balanço: deslocamento horizontal de D.', '{portico-desl,rotula,superposicao}', '{P-DESL-PORTICO}', 1, 1, false),
  ('PEF3201-2024-P3-Q2', 'PEF3201-2024-P3', 2, 3.5, 'Viga contínua simétrica de quatro tramos com cargas e momentos aplicados: diagrama de M usando θ_C = 0.', '{viga-continua,simetria,diagramas,superposicao}', '{P-VIGA-CONT,P-SIMETRIA}', 1, 2, false),
  ('PEF3201-2024-P3-Q3', 'PEF3201-2024-P3', 3, 3, '(a) Deslocamento horizontal de A num L a partir de w_C conhecido de outra vinculação; (b) incógnitas e condições de contorno de pórtico antissimétrico.', '{reciprocidade,portico-desl,simetria,hiper-portico}', '{P-BETTI,P-SIMETRIA}', 1, 3, false),
  ('PEF3201-2023-P3-Q1', 'PEF3201-2023-P3', 1, 3, 'Viga biapoiada com seção de chapas finas cortadas: τ em M e N (módulo, direção e sentido) e resultante de σ numa região.', '{tau-flexao,secao-delgada,inercia,tensao-normal,diagramas}', '{P-TAU-DELGADA,P-RESULTANTE}', 1, 1, false),
  ('PEF3201-2023-P3-Q2', 'PEF3201-2023-P3', 2, 3.5, 'Viga contínua de três tramos com carga no meio e momento aplicado em C: diagrama de M por tramos biapoiados e efeito de I(x) variável.', '{viga-continua,superposicao,diagramas,inercia-variavel,linha-elastica}', '{P-VIGA-CONT,P-LE-INTEGRA}', 1, 3, false),
  ('PEF3201-2023-P3-Q3', 'PEF3201-2023-P3', 3, 3.5, 'Pórtico isostático com balanço preso a um tirante resfriado (EA = 2EI/a²): força normal no tirante.', '{tirante,hiper-portico,portico-desl,superposicao}', '{P-TIRANTE,P-DESL-PORTICO}', 2, 4, false);

delete from public.fuja_taxonomies where subject_slug = 'sistemas-digitais-1' and exam = 'p3';
insert into public.fuja_taxonomies (subject_slug, exam, draft, summary) values
  ('sistemas-digitais-1', 'p3', true, 'Cada P3 recente tem 3 questões, uma de cada bloco: máquina de estados (com VHDL), registradores e contadores com temporização, e projeto RTL (ASM + fluxo de dados).');
insert into public.fuja_topics (subject_slug, exam, slug, name, group_name, position)
select 'sistemas-digitais-1', 'p3', slug, name, group_name, position from (values
  ('mef-analise', 'Análise de MEF (circuito ou VHDL → tabela e diagrama)', 'Máquinas de estados', 1),
  ('mef-modelagem', 'Modelagem de MEF a partir do enunciado (Moore/Mealy)', 'Máquinas de estados', 2),
  ('mef-sintese', 'Síntese de MEF com flip-flops D (codificação, excitação, Karnaugh)', 'Máquinas de estados', 3),
  ('vhdl-mef', 'VHDL de MEF (process de estado, when/else, with/select)', 'VHDL', 4),
  ('vhdl-registrador', 'VHDL de registradores e contadores (rising_edge, concatenação, unsigned)', 'VHDL', 5),
  ('flipflops', 'Latches e flip-flops (tabelas, reset/clear síncrono e assíncrono)', 'Blocos sequenciais', 6),
  ('registradores', 'Registradores de deslocamento e carga paralela', 'Blocos sequenciais', 7),
  ('contadores', 'Contadores, relógios e divisores de frequência', 'Blocos sequenciais', 8),
  ('carta-tempos', 'Cartas de tempo e planos de teste', 'Blocos sequenciais', 9),
  ('asm-uc', 'Diagrama ASM e unidade de controle', 'Projeto RTL (UC + FD)', 10),
  ('fluxo-dados', 'Fluxo de dados: MUX, registradores com enable, sinais de controle', 'Projeto RTL (UC + FD)', 11),
  ('rom-memoria', 'ROM como tabela e dimensionamento de memória', 'Projeto RTL (UC + FD)', 12),
  ('combinacional', 'Blocos combinatórios MSI (decodificador, MUX, codificador, comparador, somador)', 'Combinacional (P3 antigas)', 13),
  ('codigos', 'Códigos e aritmética (BCD, Gray, paridade, Hamming, complemento de 2)', 'Combinacional (P3 antigas)', 14)
) as t (slug, name, group_name, position);
insert into public.fuja_patterns (subject_slug, exam, code, name, recognize, method, position)
select 'sistemas-digitais-1', 'p3', code, name, recognize, method, position from (values
  ('P-MEF-ANALISE', 'Analisar MEF dada', 'Dão o circuito ou um VHDL estrutural (port map de flip-flops) e pedem tabela de transição, diagrama e se é Moore ou Mealy.', 'Escreva as equações de D de cada flip-flop e simplifique (XOR repetido se cancela). Para cada estado e cada entrada, calcule o próximo estado; a saída depende só do estado? Moore. Desenhe o diagrama a partir da tabela.', 1),
  ('P-MEF-PROJETO', 'Projetar MEF a partir de um texto', 'Uma história (jogo, esteira, sensor) e o pedido de diagrama de Moore, tabela de transição e equações com flip-flops D.', 'Liste o que o circuito precisa lembrar do passado; cada combinação vira um estado. Desenhe todas as setas para todas as entradas. Codifique (siga a codificação dada), monte a tabela de excitação (D = próximo estado), mande estados espúrios para o inicial e minimize por Karnaugh.', 2),
  ('P-VHDL-MEF', 'Completar VHDL de MEF', 'Código com process (reset, clock) já pronto e lacunas no next_s (when/else) ou na saída (with/select), às vezes com alternativas por lacuna.', 'Descubra o significado de cada estado pelas linhas já preenchidas. Para cada estado e entrada, aplique a regra e escreva o destino. Saída de Moore: depende só do estado; liste em with/select os estados que dão cada código.', 3),
  ('P-VHDL-REG', 'Completar VHDL de registrador ou contador', 'Entidade com load/enable/op e um sinal interno (intR, internal, cont) para completar dentro do process.', 'Tudo dentro de if rising_edge(clk). Teste os controles na ordem de prioridade (reset assíncrono fora do teste de borda; depois load, depois enable). Monte deslocamentos e trocas com fatias e &; conte com unsigned (+1/−1). Escreva só no sinal interno; a porta out recebe o interno fora do process.', 4),
  ('P-MSI-SEQ', 'Projetar com contador ou registrador pronto', 'Dão um CI ou bloco (contador de 6 bits, 74175, deslocador) e pedem relógio, divisor, detector de borda, shift-register ou contador com portas.', 'Identifique se CLR/RST é síncrono ou assíncrono e o nível ativo. Para parar em N, detecte N com AND dos bits em 1 (decodificação parcial basta se valores maiores nunca ocorrem). Para carga + deslocamento, use MUX 2:1 na frente de cada D. Para contar, ligue Q + 1 de volta em D.', 5),
  ('P-CARTA', 'Carta de tempos e plano de testes', 'Formas de onda para completar ou tabela de casos de teste ciclo a ciclo.', 'Marque as bordas ativas. Amostre as entradas só nelas (pulsos entre bordas somem). Atualize registradores e estado borda a borda e desenhe a saída mudando logo após a borda. Siga a convenção das linhas já preenchidas.', 6),
  ('P-ASM-UC', 'Completar o ASM da unidade de controle', 'Diagrama ASM com estados e decisões em branco (A1, B1, X, Y, C1, O1…), com UC e FD em bordas opostas.', 'Para cada estado, escreva os sinais de Moore que fazem a operação do nome do estado. Para as decisões, crie no FD um sinal de condição (comparador) e diga o que ele significa. Ligue as setas “?” de volta à decisão que reavalia o pedido.', 7),
  ('P-FD-CONTROLE', 'Fluxo de dados e sinais de controle', 'Diagrama de registradores, MUX e somador, e uma tabela de Sel/enable por estado do ASM.', 'Siga o caminho até o somador para descobrir quem é cada registrador. Em cada estado, enable = 1 só no registrador que o ASM atribui; os outros ficam em 0 (mantêm). Sel importa só quando algo é gravado; senão X.', 8),
  ('P-ROM', 'ROM como tabela', 'Pedem tamanho da ROM (endereço, palavra, capacidade) e o conteúdo de um endereço.', 'Bits de endereço = soma dos bits das entradas. Palavra = ⌈log2(maior valor + 1)⌉. Capacidade = 2^n × palavra. Conteúdo = a função aplicada aos campos do endereço.', 9)
) as p (code, name, recognize, method, position);
insert into public.fuja_papers (id, subject_slug, exam, year, duration_min, complementary, statement_path, solution_path, position)
select id, 'sistemas-digitais-1', 'p3', year::smallint, duration_min::smallint, complementary, statement_path, solution_path, position from (values
  ('PCS3115-2026-P3', 2026, 120, false, 'sistemas-digitais-1/p3/PCS3115-2026-P3_enunciado.pdf', 'sistemas-digitais-1/p3/PCS3115-2026-P3_resolucao.pdf', 1),
  ('PCS3115-2025-P3', 2025, null, false, 'sistemas-digitais-1/p3/PCS3115-2025-P3_enunciado.pdf', 'sistemas-digitais-1/p3/PCS3115-2025-P3_resolucao.pdf', 2),
  ('PCS3115-2024-P3', 2024, 120, false, 'sistemas-digitais-1/p3/PCS3115-2024-P3_enunciado.pdf', 'sistemas-digitais-1/p3/PCS3115-2024-P3_resolucao.pdf', 3),
  ('PCS3115-2022-P3', 2022, null, false, 'sistemas-digitais-1/p3/PCS3115-2022-P3_enunciado.pdf', 'sistemas-digitais-1/p3/PCS3115-2022-P3_resolucao.pdf', 4)
) as p (id, year, duration_min, complementary, statement_path, solution_path, position);
insert into public.fuja_questions (id, paper_id, number, points, summary, topics, patterns, statement_page, solution_page, voided) values
  ('PCS3115-2026-P3-Q1', 'PCS3115-2026-P3', 1, 2.8, 'Micro-ondas: detector de borda com deslocador (carta de tempos), divisor 60 Hz → 1 Hz com contador e FF D, e timer decrescente em VHDL com lacunas.', '{registradores,contadores,carta-tempos,vhdl-registrador}', '{P-MSI-SEQ,P-CARTA,P-VHDL-REG}', 1, 1, false),
  ('PCS3115-2026-P3-Q2', 'PCS3115-2026-P3', 2, 3.7, 'Drone semeador: ler o ASM (sinais B–F), identificar registradores do fluxo de dados, lógica do comparador, sinais de controle e plano de testes.', '{asm-uc,fluxo-dados,carta-tempos}', '{P-FD-CONTROLE,P-ASM-UC,P-CARTA}', 3, 4, false),
  ('PCS3115-2026-P3-Q3', 'PCS3115-2026-P3', 3, 3.5, 'Esteira com sensor S e garra G: MEF de Moore com 4 estados, tabela de transição e equações com FF D.', '{mef-modelagem,mef-sintese}', '{P-MEF-PROJETO}', 5, 8, false),
  ('PCS3115-2025-P3-Q1', 'PCS3115-2025-P3', 1, 3.3, 'Esteira de minério: lacunas em VHDL de registrador circular e de MEF de Moore que detecta 11 (e depois também 00).', '{vhdl-registrador,registradores,vhdl-mef,mef-modelagem}', '{P-VHDL-MEF,P-VHDL-REG}', 1, 1, false),
  ('PCS3115-2025-P3-Q2', 'PCS3115-2025-P3', 2, 3, 'RS-232C: carta de tempos de um caractere com paridade ímpar, transmissão com registrador de deslocamento de 11 bits e controle por contador.', '{carta-tempos,registradores,contadores,codigos}', '{P-CARTA,P-MSI-SEQ}', 2, 3, false),
  ('PCS3115-2025-P3-Q3', 'PCS3115-2025-P3', 3, 3.7, 'Volume de um filtro: ROM para R²h, multiplicação por 3,125 com deslocamentos, sinais de controle do FD e ASM de alarme cheio/vazio.', '{rom-memoria,asm-uc,fluxo-dados}', '{P-FD-CONTROLE,P-ROM,P-ASM-UC}', 4, 6, false),
  ('PCS3115-2024-P3-Q1', 'PCS3115-2024-P3', 1, 3.5, 'Jokempô: MEF de Moore com 3 estados e FF D (tabelas e equações) e MEF de 6 estados em VHDL com lacunas.', '{mef-modelagem,mef-sintese,vhdl-mef}', '{P-MEF-PROJETO,P-VHDL-MEF}', 1, 1, false),
  ('PCS3115-2024-P3-Q2', 'PCS3115-2024-P3', 2, 3, '74175 (4 FF D, CLR assíncrono): explicar, montar shift-register à direita com 74157 e contador síncrono com 7483.', '{flipflops,registradores,contadores}', '{P-MSI-SEQ}', 2, 4, false),
  ('PCS3115-2024-P3-Q3', 'PCS3115-2024-P3', 3, 3.5, 'Dominó: registrador de 9 bits P|D1|D0 em VHDL (zera, gira, carrega, desloca) e ASM da UC que testa e descarta peças.', '{vhdl-registrador,registradores,asm-uc,fluxo-dados}', '{P-ASM-UC,P-VHDL-REG}', 4, 6, false),
  ('PCS3115-2022-P3-Q1', 'PCS3115-2022-P3', 1, 3, 'MEF em VHDL estrutural (2 FF D): tabela, diagrama, Moore/Mealy e reescrita comportamental com when/else.', '{mef-analise,vhdl-mef,flipflops}', '{P-MEF-ANALISE,P-VHDL-MEF}', 1, 1, false),
  ('PCS3115-2022-P3-Q2', 'PCS3115-2022-P3', 2, 3.5, 'Relógio 00:00–23:59 com dois contadores de 6 bits (CLR síncrono), somador em ROM e detector de múltiplo de 8.', '{contadores,rom-memoria,combinacional}', '{P-MSI-SEQ,P-ROM}', 2, 4, false),
  ('PCS3115-2022-P3-Q3', 'PCS3115-2022-P3', 3, 3.5, 'Contador bidirecional de 32 bits em VHDL (load, count, plus) e ASM da UC que trava a contagem entre min e max.', '{vhdl-registrador,asm-uc,fluxo-dados,contadores}', '{P-ASM-UC,P-VHDL-REG}', 3, 5, false);

delete from public.fuja_taxonomies where subject_slug = 'sistemas-digitais-2' and exam = 'p3';
insert into public.fuja_taxonomies (subject_slug, exam, draft, summary) values
  ('sistemas-digitais-2', 'p3', true, 'Cada P3 recente tem 3 questões em torno do PoliLEGv8 (LEGv8): programas em assembly e memória, o processador monociclo com uma instrução nova, e componentes/verificação (em 2025, multiciclo e falhas). Os tópicos do último grupo só caíam nas P3 de 2016 a 2019.');
insert into public.fuja_topics (subject_slug, exam, slug, name, group_name, position)
select 'sistemas-digitais-2', 'p3', slug, name, group_name, position from (values
  ('asm-simulacao', 'Simulação de programas assembly LEGv8 (registradores, laços, desvios)', 'Programação do PoliLEGv8', 1),
  ('asm-subrotina', 'Sub-rotinas, recursão e pilha (BL, BR, RET, X30, X29)', 'Programação do PoliLEGv8', 2),
  ('codificacao', 'Formatos e codificação binária das instruções (R, I, D, CB, B)', 'Programação do PoliLEGv8', 3),
  ('memoria-bytes', 'Memória de dados byte a byte (doubleword, big endian, LDUR/STUR)', 'Programação do PoliLEGv8', 4),
  ('monociclo-fd', 'Fluxo de dados monociclo: caminhos e multiplexadores', 'Processador PoliLEGv8', 5),
  ('sinais-controle', 'Sinais da unidade de controle (Reg2Loc, ALUSrc, MemtoReg, ALUOp; 0/1/X)', 'Processador PoliLEGv8', 6),
  ('nova-instrucao', 'Inclusão de nova instrução (ADDI, MOVZ, BR, BL, RET)', 'Processador PoliLEGv8', 7),
  ('ula-extensao', 'ULA, flags (N, Z, C, V) e extensão de sinal', 'Processador PoliLEGv8', 8),
  ('multiciclo', 'Processador multiciclo: estágios e registradores intermediários', 'Processador PoliLEGv8', 9),
  ('desempenho', 'Desempenho: ciclos por instrução, tempo de execução, mono × multiciclo', 'Processador PoliLEGv8', 10),
  ('vhdl-componentes', 'VHDL de componentes do processador (banco de registradores, XZR)', 'Verificação', 11),
  ('verificacao-teste', 'Plano de testes, testbench e bancada de testes', 'Verificação', 12),
  ('falhas', 'Depuração de falhas: sinal travado, FMEA', 'Verificação', 13),
  ('rtl-asm', 'Projeto RTL: pseudocódigo, ASM, unidade de controle e fluxo de dados', 'Conteúdo das P3 antigas', 14),
  ('memorias-pld', 'Memórias (ROM, SRAM, DRAM), mapa e decodificação de endereços, PLDs', 'Conteúdo das P3 antigas', 15),
  ('sintese-barramentos', 'Síntese de alto nível, barramentos (AMBA AHB) e interfaces assíncronas', 'Conteúdo das P3 antigas', 16)
) as t (slug, name, group_name, position);
insert into public.fuja_patterns (subject_slug, exam, code, name, recognize, method, position)
select 'sistemas-digitais-2', 'p3', code, name, recognize, method, position from (values
  ('P-SIM-ASM', 'Simular programa assembly', 'Um código LEGv8 (às vezes com o C ao lado) e a pergunta “qual o valor de X… a cada iteração / no final” ou “quantas instruções são executadas”.', 'Monte uma tabela com uma coluna por registrador e uma linha por passagem no topo do laço. Execute instrução a instrução, decidindo cada CBZ pelo valor atual. Conte as voltas pelo registrador que o CBZ testa e não esqueça o último CBZ, o que sai do laço.', 1),
  ('P-PILHA', 'Sub-rotina e pilha', 'BL, BR X30, RET, recursão, X29/SP com SUBI #16 e STUR/LDUR em [X29, #…].', 'BL grava PC + 4 em X30 e desvia; BR X30 volta. Em recursão, X30 e os argumentos que serão usados depois do BL vão para a pilha antes da chamada e voltam depois. Cada chamada desce o ponteiro e sobe na saída: no fim ele volta ao valor inicial; o mínimo é inicial − tamanho do quadro × profundidade.', 2),
  ('P-DECOD', 'Decodificar ou codificar instruções binárias', 'Palavras de 32 bits num testbench ou “mostre o valor dos campos Rn e Rd”.', 'Ache o formato pelo opcode (11 bits R/D, 10 bits I, 8 bits CB, 6 bits B). Corte os campos: R = opcode|Rm|shamt|Rn|Rd (11,5,6,5,5); D = opcode|offset|op2|Rn|Rt (11,9,2,5,5); CB = opcode|offset|Rt (8,19,5); B = opcode|offset (6,26). Offsets são em complemento de 2; desvio = PC + 4·offset.', 3),
  ('P-MEM', 'Memória byte a byte', 'Tabela de bytes por endereço, LDUR/STUR de 8 bytes e “escreva o valor de cada byte”.', 'Uma doubleword ocupa 8 endereços seguidos. Em big endian, o byte de menor endereço é o mais significativo. Escreva o valor em 16 dígitos hexa e distribua dois dígitos por endereço, a partir do endereço base.', 4),
  ('P-CAMINHO', 'Instrução no fluxo de dados monociclo', 'Diagrama do PoliLEGv8 e “marque os sinais dos MUX / os caminhos ativos” para uma instrução.', 'Classe da instrução → sinais: R: Reg2Loc 0, ALUSrc 0, MemtoReg 0, RegWrite 1. LDUR: ALUSrc 1, MemtoReg 1, MemRead 1, RegWrite 1. STUR: Reg2Loc 1, ALUSrc 1, MemWrite 1. CBZ: Reg2Loc 1, Branch 1, ALUOp 01. B: UncondBranch 1. Depois siga os fios com os valores numéricos.', 5),
  ('P-NOVA-INSTR', 'Incluir nova instrução', 'Formato e descrição de uma instrução nova (ADDI, MOVZ, BR, BL, RET) e pedido de mudanças no FD, tabela de sinais e exemplo.', 'Liste o que a instrução faz (de onde vem cada operando, para onde vai o resultado, como fica o PC). Para cada caminho que não existe, um MUX novo com sinal novo que vale 0 nas outras instruções. Sinais de escrita (RegWrite, MemWrite) nunca são X; sinais de seleção cujo resultado é descartado são X.', 6),
  ('P-FLAGS-SE', 'ULA, flags e extensão de sinal', 'Desenho da ULA de 64 bits com ula1bit, ou o bloco Sign-extend, com o pedido de “mostre a implementação”.', 'Extensão de sinal: copie o bit de sinal do campo para todos os bits acima. N = bit 63 do resultado; Z = NOR de todos os bits; C = CarryOut do bit 63; V = CarryIn63 XOR CarryOut63.', 7),
  ('P-VHDL-BUG', 'Achar o erro no VHDL de um componente', 'Código VHDL de um bloco do processador “que tem uma falha não relacionada a bibliotecas”.', 'Compare com a especificação do LEGv8, não com a sintaxe: XZR (registrador 31 lê 0 e não é gravado), escrita só na borda com enable, leitura combinacional. Aponte as linhas e escreva a correção.', 8),
  ('P-PLANO-TESTE', 'Plano de testes', '“Mostre um plano de testes / casos de teste para o testbench” de um circuito.', 'Uma linha por funcionalidade e por caso de canto: reset, cada instrução, operandos negativos, registrador zero, overflow nos dois sentidos, limites do imediato. Cada caso com entrada concreta e saída esperada calculada.', 9),
  ('P-FALHA', 'Sinal travado e FMEA', 'Sintomas de um processador numa FPGA ou tabela de modos de falha (sinal travado em 0/1) por instrução.', 'Para cada sinal, ache as instruções em que o valor correto é o oposto do travado: só elas são afetadas. Enable travado em 1 só estraga se o registrador recebe valor diferente antes de ser lido; travado em 0 estraga toda instrução que precisa daquele registrador.', 10),
  ('P-CICLOS', 'Ciclos e tempo de execução', 'Tabela de estágios (IF, ID, EX, MEM, REGW, PC), tempos por instrução em ps e comparação com o monociclo.', 'Ciclos = soma dos estágios usados (memória: 1 ciclo por byte). Tempo = Σ (nº de instruções de cada tipo × tempo do tipo). Monociclo = nº de instruções × T_mono, com T_mono ≥ instrução mais lenta.', 11),
  ('P-RTL', 'Projeto RTL com UC e FD', 'Algoritmo em pseudocódigo (raiz quadrada, MMC, ordenação) e pedido de ASM, fluxo de dados e sinais de controle.', 'Cada variável vira registrador, cada operação vira bloco (somador, comparador). Escreva o ASM de alto nível, depois troque cada atribuição pelos sinais de carga/seleção e cada teste por um sinal de status do FD.', 12)
) as p (code, name, recognize, method, position);
insert into public.fuja_papers (id, subject_slug, exam, year, duration_min, complementary, statement_path, solution_path, position)
select id, 'sistemas-digitais-2', 'p3', year::smallint, duration_min::smallint, complementary, statement_path, solution_path, position from (values
  ('PCS3225-2025-P3', 2025, 135, false, 'sistemas-digitais-2/p3/PCS3225-2025-P3_enunciado.pdf', 'sistemas-digitais-2/p3/PCS3225-2025-P3_resolucao.pdf', 1),
  ('PCS3225-2024-P3', 2024, 120, false, 'sistemas-digitais-2/p3/PCS3225-2024-P3_enunciado.pdf', 'sistemas-digitais-2/p3/PCS3225-2024-P3_resolucao.pdf', 2),
  ('PCS3225-2023-P3', 2023, null, false, 'sistemas-digitais-2/p3/PCS3225-2023-P3_enunciado.pdf', 'sistemas-digitais-2/p3/PCS3225-2023-P3_resolucao.pdf', 3)
) as p (id, year, duration_min, complementary, statement_path, solution_path, position);
insert into public.fuja_questions (id, paper_id, number, points, summary, topics, patterns, statement_page, solution_page, voided) values
  ('PCS3225-2025-P3-Q1', 'PCS3225-2025-P3', 1, 3.8, 'Incluir BL ou RET no PoliLEGv8 monociclo (fluxo de dados, tabela de sinais com ImmMSB/ImmLSB) e dizer o que muda no multiciclo e em quais fases da UC.', '{nova-instrucao,asm-subrotina,sinais-controle,multiciclo}', '{P-NOVA-INSTR,P-CAMINHO}', 1, 1, false),
  ('PCS3225-2025-P3-Q2', 'PCS3225-2025-P3', 2, 2.8, 'Sinal de controle travado: diagnosticar o defeito da UC do monociclo pelos sintomas de um programa de teste e montar a FMEA de 5 enables do multiciclo.', '{falhas,sinais-controle,multiciclo}', '{P-FALHA}', 3, 5, false),
  ('PCS3225-2025-P3-Q3', 'PCS3225-2025-P3', 3, 3.4, 'Multiciclo: estágios e ciclos por instrução (1 ciclo por byte de memória), contagem de instruções e tempo de dois laços, e T_mono a partir do qual o multiciclo compensa.', '{multiciclo,desempenho}', '{P-CICLOS,P-SIM-ASM}', 5, 7, false),
  ('PCS3225-2024-P3-Q1', 'PCS3225-2024-P3', 1, 3, 'Número triangular iterativo e recursivo em LEGv8: papel de X0, X1, XZR e X30, laço com CBZ/B, BL/BR, pilha com X29 e valor final de X29.', '{asm-subrotina,asm-simulacao}', '{P-PILHA,P-SIM-ASM}', 1, 1, false),
  ('PCS3225-2024-P3-Q2', 'PCS3225-2024-P3', 2, 3.5, 'Escolher entre MOVZ e BR e incluí-la no PoliLEGv8 monociclo: mudanças no fluxo de dados, tabela de sinais de controle (0/1/X), sinal novo e exemplo BR X12 / MOVZ X7, #12.', '{nova-instrucao,sinais-controle,monociclo-fd,codificacao}', '{P-NOVA-INSTR,P-CAMINHO}', 2, 3, false),
  ('PCS3225-2024-P3-Q3', 'PCS3225-2024-P3', 3, 3.5, 'Banco de registradores em VHDL sem XZR; decodificar 10 instruções binárias de uma bancada de testes, contar bytes e prever registradores e memória (big endian).', '{vhdl-componentes,codificacao,memoria-bytes,verificacao-teste}', '{P-DECOD,P-VHDL-BUG,P-MEM}', 4, 6, false),
  ('PCS3225-2023-P3-Q1', 'PCS3225-2023-P3', 1, 3, 'Algoritmo de Euclides por subtrações em C e em assembly do PoliLEG: valores carregados da memória e sequência de X20/X21 no laço.', '{asm-simulacao,memoria-bytes}', '{P-SIM-ASM,P-MEM}', 1, 1, false),
  ('PCS3225-2023-P3-Q2', 'PCS3225-2023-P3', 2, 4, 'PoliLEG monociclo: estado dos registradores e sinais dos MUX na 1ª execução de SUB X21,X21,X20; incluir ADDI X20,X5,#7 (sinais, caminho, Rn e Rd).', '{monociclo-fd,sinais-controle,nova-instrucao,codificacao}', '{P-CAMINHO,P-NOVA-INSTR,P-DECOD}', 2, 3, false),
  ('PCS3225-2023-P3-Q3', 'PCS3225-2023-P3', 3, 3, 'Extensão de sinal de 9 para 64 bits, flags N e C da ULA de 64 bits e plano de testes de uma calculadora ADD/ADDI de 16 bits.', '{ula-extensao,verificacao-teste}', '{P-FLAGS-SE,P-PLANO-TESTE}', 3, 5, false);
