-- Questões do Fuja, geradas por scripts/fujas/questoes.mjs. Não edite à mão: rode o script de novo.
-- Pastas: mecanica-fluidos-1/p2.

delete from public.fuja_taxonomies where subject_slug = 'mecanica-fluidos-1' and exam = 'p2';
insert into public.fuja_taxonomies (subject_slug, exam, draft, summary, mock_duration_min) values
  ('mecanica-fluidos-1', 'p2', true, 'Conteúdo da P2: Bernoulli, leis integrais em volume de controle (massa e energia), perdas de carga e máquinas.', null);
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
