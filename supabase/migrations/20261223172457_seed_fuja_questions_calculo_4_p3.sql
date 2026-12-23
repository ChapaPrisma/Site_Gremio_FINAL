-- Questões do Fuja, geradas por scripts/fujas/questoes.mjs. Não edite à mão: rode o script de novo.
-- Pastas: calculo-4/p3.

delete from public.fuja_taxonomies where subject_slug = 'calculo-4' and exam = 'p3';
insert into public.fuja_taxonomies (subject_slug, exam, draft, summary, mock_duration_min) values
  ('calculo-4', 'p3', true, 'A P3 de Cálculo IV é só equações diferenciais ordinárias (itens 12 a 14 do programa): EDOs de 1ª ordem (linear, separável, homogênea, Bernoulli, exata e fator integrante) e EDOs lineares de ordem n (coeficientes constantes, coeficientes a determinar, variação de parâmetros, Euler-Cauchy). Séries de potências e de Fourier ficaram na P2 de 2023 a 2025. O item 15 (EDO por séries de potências) não caiu em nenhuma P3 que temos.', null);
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
