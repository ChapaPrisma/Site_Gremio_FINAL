-- Questões do Fuja, geradas por scripts/fujas/questoes.mjs. Não edite à mão: rode o script de novo.
-- Pastas: circuitos-2/p3.

delete from public.fuja_taxonomies where subject_slug = 'circuitos-2' and exam = 'p3';
insert into public.fuja_taxonomies (subject_slug, exam, draft, summary, mock_duration_min) values
  ('circuitos-2', 'p3', true, 'A P3 de Circuitos Elétricos II cobre o fim do programa: potência em regime senoidal, acoplamento magnético, quadripolos e Bode. As P3 de 2023 e 2024 misturam 2 discursivas e testes de folha óptica; a de 2025 tem só 2 discursivas no arquivo. Os tópicos separam potência, transformador ideal e perfeito, cada família de parâmetros de quadripolo e as três formas de cobrar Bode.', null);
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
