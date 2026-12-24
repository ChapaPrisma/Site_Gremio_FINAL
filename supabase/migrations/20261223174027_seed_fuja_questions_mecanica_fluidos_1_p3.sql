-- Questões do Fuja, geradas por scripts/fujas/questoes.mjs. Não edite à mão: rode o script de novo.
-- Pastas: mecanica-fluidos-1/p3.

delete from public.fuja_taxonomies where subject_slug = 'mecanica-fluidos-1' and exam = 'p3';
insert into public.fuja_taxonomies (subject_slug, exam, draft, summary, mock_duration_min) values
  ('mecanica-fluidos-1', 'p3', true, 'Toda P3 de Mecânica dos Fluidos I que temos (2016–2019 e 2023–2025) tem a mesma cara: uma questão de quantidade de movimento num volume de controle, uma de escoamento laminar resolvido por Navier-Stokes e uma de instalação com bomba (perdas, curva do sistema, rotor). Os três blocos são essas três famílias.', null);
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
