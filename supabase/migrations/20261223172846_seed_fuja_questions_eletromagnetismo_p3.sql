-- Questões do Fuja, geradas por scripts/fujas/questoes.mjs. Não edite à mão: rode o script de novo.
-- Pastas: eletromagnetismo/p3.

delete from public.fuja_taxonomies where subject_slug = 'eletromagnetismo' and exam = 'p3';
insert into public.fuja_taxonomies (subject_slug, exam, draft, summary, mock_duration_min) values
  ('eletromagnetismo', 'p3', true, 'A P3 de Eletromagnetismo cobre a parte magnética do fim do programa. As provas de 2023 a 2025 têm sempre um circuito magnético com indutâncias, quase sempre ímã ou histerese, e uma questão de campo (Biot-Savart, solenoide ou Poynting). Os tópicos separam circuitos, materiais e forças para o mapa de calor diferenciar; indução e eletrostática ficam para o histórico.', null);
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
