-- Questões do Fuja, geradas por scripts/fujas/questoes.mjs. Não edite à mão: rode o script de novo.
-- Pastas: resistencia-materiais-1/p3.

delete from public.fuja_taxonomies where subject_slug = 'resistencia-materiais-1' and exam = 'p3';
insert into public.fuja_taxonomies (subject_slug, exam, draft, summary, mock_duration_min) values
  ('resistencia-materiais-1', 'p3', true, 'A P3 de Resistência dos Materiais I cobre o fim do programa: tensões de cisalhamento na flexão (seções delgadas), deslocamentos (linha elástica e superposição) e estruturas hiperestáticas pelo método dos esforços. Os blocos seguem essas três famílias.', null);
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
