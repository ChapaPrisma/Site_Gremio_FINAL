-- Questões do Fuja, geradas por scripts/fujas/questoes.mjs. Não edite à mão: rode o script de novo.
-- Pastas: algebra-linear-2/p3.

delete from public.fuja_taxonomies where subject_slug = 'algebra-linear-2' and exam = 'p3';
insert into public.fuja_taxonomies (subject_slug, exam, draft, summary, mock_duration_min) values
  ('algebra-linear-2', 'p3', true, 'A P3 de Álgebra Linear II cobre o que vem depois da P2 (produto interno e TL básicas). Nas P3 de 2023 a 2025 isso foi matriz de TL em bases e mudança de base, autovalores e diagonalização, potências de matriz e, em 2025, sistemas de EDOs. Operadores simétricos, cônicas, quádricas e espaços complexos só aparecem nas P3 de 2016 a 2019.', null);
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
