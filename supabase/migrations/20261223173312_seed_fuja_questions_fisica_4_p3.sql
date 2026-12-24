-- Questões do Fuja, geradas por scripts/fujas/questoes.mjs. Não edite à mão: rode o script de novo.
-- Pastas: fisica-4/p3.

delete from public.fuja_taxonomies where subject_slug = 'fisica-4' and exam = 'p3';
insert into public.fuja_taxonomies (subject_slug, exam, draft, summary, mock_duration_min) values
  ('fisica-4', 'p3', true, 'A P3 de Física IV cobre a mecânica quântica do fim do programa, e as provas de 2016 a 2025 seguem o mesmo esqueleto: uma questão de função de onda (gaussiana) ou poço infinito, uma de potencial por partes com condições de contorno e uma de átomo de hidrogênio. Os tópicos usam os mesmos nomes do Fuja das P2, divididos em partes mais finas porque a P3 concentra tudo nessa área.', null);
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
