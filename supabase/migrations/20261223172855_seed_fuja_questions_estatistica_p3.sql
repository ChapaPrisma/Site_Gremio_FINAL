-- Questões do Fuja, geradas por scripts/fujas/questoes.mjs. Não edite à mão: rode o script de novo.
-- Pastas: estatistica/p3.

delete from public.fuja_taxonomies where subject_slug = 'estatistica' and exam = 'p3';
insert into public.fuja_taxonomies (subject_slug, exam, draft, summary, mock_duration_min) values
  ('estatistica', 'p3', true, 'A P3 de Estatística cobre o fim do programa: ANOVA (um e dois fatores) e regressão (simples, transformada e múltipla). O qui-quadrado caía na P3 até 2019 e hoje está na P2; os tópicos de aderência só aparecem no histórico.', null);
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
