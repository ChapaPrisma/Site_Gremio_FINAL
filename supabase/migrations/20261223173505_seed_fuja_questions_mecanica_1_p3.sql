-- Questões do Fuja, geradas por scripts/fujas/questoes.mjs. Não edite à mão: rode o script de novo.
-- Pastas: mecanica-1/p3.

delete from public.fuja_taxonomies where subject_slug = 'mecanica-1' and exam = 'p3';
insert into public.fuja_taxonomies (subject_slug, exam, draft, summary, mock_duration_min) values
  ('mecanica-1', 'p3', true, 'A P3 de Mecânica I cobre o fim do programa: propriedades inerciais e dinâmica do corpo rígido. Nas provas que temos, ela é única para todas as turmas (o cabeçalho não indica turma). Os blocos separam as três famílias de questão que se repetem: energia (TEC), TR + TQMA no plano e eixo fixo em 3D.', null);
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
