-- Questões do Fuja, geradas por scripts/fujas/questoes.mjs. Não edite à mão: rode o script de novo.
-- Pastas: fisica-2/p2.

delete from public.fuja_taxonomies where subject_slug = 'fisica-2' and exam = 'p2';
insert into public.fuja_taxonomies (subject_slug, exam, draft, summary, mock_duration_min) values
  ('fisica-2', 'p2', true, 'Em Física II, o que cai na P2 muda de turma para turma (cada engenharia tem um ritmo): nas provas que temos, 2023 e 2025 foram só de oscilações, 2024 só de ondas, e 2021 e 2022 misturaram as duas coisas. Por isso a matéria está organizada por blocos de conteúdo: confira no programa da sua turma quais blocos caem na sua prova.', 120);
insert into public.fuja_topics (subject_slug, exam, slug, name, group_name, position)
select 'fisica-2', 'p2', slug, name, group_name, position from (values
  ('mhs-molas', 'MHS, molas e pêndulo', 'Oscilações', 1),
  ('amortecimento', 'Oscilador amortecido: regimes e decaimento', 'Oscilações', 2),
  ('condicoes-iniciais', 'Condições iniciais e constantes da solução', 'Oscilações', 3),
  ('forcado-amplitude', 'Oscilador forçado: amplitude e fase', 'Oscilações', 4),
  ('ressonancia-potencia', 'Ressonância: potência, largura e fator Q', 'Oscilações', 5),
  ('ondas-progressivas', 'Ondas progressivas: v, λ, T e gráficos', 'Ondas', 6),
  ('energia-onda', 'Energia e potência de ondas', 'Ondas', 7),
  ('pulsos-reflexao', 'Pulsos e reflexão', 'Ondas', 8),
  ('ondas-estacionarias', 'Ondas estacionárias e modos normais', 'Ondas', 9),
  ('batimentos', 'Batimentos e velocidade de grupo', 'Ondas', 10),
  ('tubos-sonoros', 'Som e tubos sonoros', 'Ondas', 11)
) as t (slug, name, group_name, position);
insert into public.fuja_patterns (subject_slug, exam, code, name, recognize, method, position)
select 'fisica-2', 'p2', code, name, recognize, method, position from (values
  ('P-COEF', 'Identificar γ, ω₀ e F₀/m', 'Equação ẍ + Bẋ + Cx = … dada, ou m, k e b no enunciado', 'Compare termo a termo com ẍ + γẋ + ω₀²x = (F₀/m) cos Ωt: γ = b/m, ω₀² = k/m. Com duas molas no mesmo bloco, some as constantes.', 1),
  ('P-REGIME', 'Qual é o regime?', 'Pedem o regime do movimento ou a forma da solução/velocidade', 'Compare γ/2 com ω₀: menor → subcrítico (oscila com ω = √(ω₀² − γ²/4)); igual → crítico, e^(−γt/2)(A₀ + B₀t); maior → supercrítico, duas exponenciais com β = √(γ²/4 − ω₀²). Oscilando exatamente em ω₀ e sem perda: MHS.', 2),
  ('P-DECAIMENTO', 'Decaimento da amplitude', 'A amplitude cai para uma fração conhecida depois de N oscilações', 'A(t) = A₀ e^(−γt/2): o expoente é γt/2, não γt. Depois, ω₀² = ω² + γ²/4 com ω = 2π/T.', 3),
  ('P-CI', 'Condições iniciais', 'Pedem as constantes (A₀, B₀, A, φ) da solução', 'Escreva x(t) completo (transiente + estacionário, se houver força), derive e imponha x(0) e ẋ(0). Cuide do sinal da velocidade inicial.', 4),
  ('P-AMP', 'Amplitude e fase estacionárias', 'Força F₀ cos Ωt e pedem A(Ω), φ(Ω) ou x(t) no regime estacionário', 'A = (F₀/m)/√((ω₀² − Ω²)² + γ²Ω²), tan φ = −γΩ/(ω₀² − Ω²). O bloco oscila com a frequência Ω da força, não com ω₀.', 5),
  ('P-AMP-MAX', 'Amplitude na ressonância', 'Pedem a maior amplitude possível, ou a amplitude em Ω = ω₀', 'Em Ω = ω₀: A = F₀/(mγω₀) = F₀/(bω₀). Máximo exato (sem amortecimento fraco): Ω² = ω₀² − γ²/2 e A_max = (F₀/m)/(γ√(ω₀² − γ²/4)).', 6),
  ('P-FASE', 'Fase perto da ressonância', 'Frequência da força ajustada logo abaixo ou acima de ω₀', 'φ = −arctan(γΩ/(ω₀² − Ω²)): Ω → ω₀ dá φ → −π/2 (o movimento atrasa um quarto de ciclo). Valores exatos: calcule tan φ e escolha o quadrante pelo sinal de ω₀² − Ω².', 7),
  ('P-LARGURA', 'Ler a curva de ressonância', 'Gráfico de P̄(Ω) ou de A²(Ω) com pico', 'Pico em ω₀; largura total à meia altura = γ; Q = ω₀/γ; P̄_max = F₀²/(2mγ). Mesma largura ⇒ mesmo γ.', 8),
  ('P-ONDA-GRAF', 'Ler a onda no gráfico', 'Gráficos u × t, u × x ou instantâneos em tempos diferentes', 'u × t dá T e A; u × x dá λ; o deslocamento entre instantâneos dá v e o sentido. Monte y = A cos(kx ∓ ωt + φ) e fixe φ por um ponto conhecido.', 9),
  ('P-RELACOES', 'Relações básicas da onda', 'Tensão, densidade, tempos ou distâncias dados; pedem v, λ ou T', 'v = λ/T = ω/k = √(F/µ). Do vale à crista passa meio período. Velocidade máxima de um ponto da corda é Aω (não é v).', 10),
  ('P-POT-ONDA', 'Potência transportada', 'Pedem a potência média de uma onda numa corda, ou como ela muda', 'P = ½µω²A²v. Com F e µ fixos, v não muda: mudar λ obriga ω a mudar na proporção inversa.', 11),
  ('P-PULSO', 'Pulso e reflexão', 'Pulso f(αx ± βt) dado; pedem posição do pico ou o pulso refletido', 'Mesmo sinal entre x e t ⇒ vai para −x; v = β/α; pico onde o argumento zera. Extremidade fixa inverte o pulso, solta não inverte; o refletido troca o sinal de t.', 12),
  ('P-MODOS', 'Modos normais da corda', 'Corda com extremidades fixas, harmônicos ou frequências consecutivas', 'λₙ = 2L/n, fₙ = n·v/(2L); fₙ₊₁ − fₙ = f₁; f ∝ √F. Conte os ventres para achar n.', 13),
  ('P-ESTAC', 'Anatomia da onda estacionária', 'Duas ondas iguais em sentidos opostos, ou ponto num ventre', 'Nós a cada λ/2; o ventre oscila com amplitude 2A e velocidade máxima 2Aω; o período é o das ondas que se somam.', 14),
  ('P-BATIMENTO', 'Batimentos', 'Padrão de batimento no gráfico, ou dois sons/tubos de frequências próximas', 'f_b = |f₁ − f₂| (máximos de intensidade por segundo). Envoltória com Δk/2 e Δω/2; v_g = Δω/Δk, v_f = ω̄/k̄. Tubo aberto nas duas pontas: f = n·v/(2L).', 15)
) as p (code, name, recognize, method, position);
insert into public.fuja_papers (id, subject_slug, exam, year, duration_min, complementary, statement_path, solution_path, position)
select id, 'fisica-2', 'p2', year::smallint, duration_min::smallint, complementary, statement_path, solution_path, position from (values
  ('4323102-2025-P2', 2025, null, false, 'fisica-2/p2/4323102-2025-P2_enunciado.pdf', 'fisica-2/p2/4323102-2025-P2_resolucao.pdf', 1),
  ('4323102-2024-P2', 2024, null, false, 'fisica-2/p2/4323102-2024-P2_enunciado.pdf', 'fisica-2/p2/4323102-2024-P2_resolucao.pdf', 2),
  ('4323102-2023-P2', 2023, null, false, 'fisica-2/p2/4323102-2023-P2_enunciado.pdf', 'fisica-2/p2/4323102-2023-P2_resolucao.pdf', 3),
  ('4323102-2022-P2', 2022, null, false, 'fisica-2/p2/4323102-2022-P2_enunciado.pdf', 'fisica-2/p2/4323102-2022-P2_resolucao.pdf', 4),
  ('4323101-2021-P2', 2021, null, false, 'fisica-2/p2/4323101-2021-P2_enunciado.pdf', 'fisica-2/p2/4323101-2021-P2_resolucao.pdf', 5)
) as p (id, year, duration_min, complementary, statement_path, solution_path, position);
insert into public.fuja_questions (id, paper_id, number, points, summary, topics, patterns, statement_page, solution_page, voided) values
  ('4323102-2025-P2-Q1', '4323102-2025-P2', 1, 0.5, 'Amplitude cai a 1/e² em duas oscilações: coeficiente B = γ.', '{amortecimento}', '{P-DECAIMENTO}', 1, 1, false),
  ('4323102-2025-P2-Q2', '4323102-2025-P2', 2, 1, 'Mesmo oscilador: coeficiente C = ω₀².', '{amortecimento}', '{P-DECAIMENTO}', 1, 2, false),
  ('4323102-2025-P2-Q3', '4323102-2025-P2', 3, 1.5, 'Mesmo oscilador: amplitude pelas condições iniciais.', '{condicoes-iniciais}', '{P-CI}', 2, 2, false),
  ('4323102-2025-P2-Q4', '4323102-2025-P2', 4, 2, 'Mesmo oscilador, agora forçado: amplitude máxima estacionária.', '{forcado-amplitude}', '{P-AMP-MAX}', 2, 3, false),
  ('4323102-2025-P2-Q5', '4323102-2025-P2', 5, 1, 'Duas curvas de potência: razão entre as massas.', '{ressonancia-potencia}', '{P-LARGURA}', 3, 4, false),
  ('4323102-2025-P2-Q6', '4323102-2025-P2', 6, 1.5, 'Mesmo gráfico: amplitude do oscilador 2 na ressonância.', '{ressonancia-potencia,forcado-amplitude}', '{P-LARGURA}', 3, 5, false),
  ('4323102-2025-P2-Q7', '4323102-2025-P2', 7, 1, 'Força logo abaixo de ω₀: fase do movimento (repetida de 2023).', '{forcado-amplitude}', '{P-FASE}', 4, 6, false),
  ('4323102-2025-P2-Q8', '4323102-2025-P2', 8, 1.5, 'Mesma situação: amplitude na ressonância (repetida de 2023).', '{forcado-amplitude}', '{P-AMP-MAX}', 4, 6, false),
  ('4323102-2024-P2-Q1', '4323102-2024-P2', 1, 0.5, 'Gráficos u × t e u × x: velocidade de propagação.', '{ondas-progressivas}', '{P-ONDA-GRAF}', 1, 1, false),
  ('4323102-2024-P2-Q2', '4323102-2024-P2', 2, 0.5, 'Mesma onda: velocidade transversal máxima de um ponto.', '{ondas-progressivas}', '{P-RELACOES}', 1, 2, false),
  ('4323102-2024-P2-Q3', '4323102-2024-P2', 3, 1, 'Cabo submarino: comprimento de onda a partir de tensão, densidade e tempo vale-crista.', '{ondas-progressivas}', '{P-RELACOES}', 1, 2, false),
  ('4323102-2024-P2-Q4', '4323102-2024-P2', 4, 1, 'Fio de aço: potência média transportada.', '{energia-onda}', '{P-POT-ONDA}', 2, 3, false),
  ('4323102-2024-P2-Q5', '4323102-2024-P2', 5, 1, 'Mesmo fio: efeito de dobrar λ na potência.', '{energia-onda}', '{P-POT-ONDA}', 2, 4, false),
  ('4323102-2024-P2-Q6', '4323102-2024-P2', 6, 1, 'Pulso gaussiano: sentido, velocidade e posição do pico.', '{pulsos-reflexao}', '{P-PULSO}', 2, 4, false),
  ('4323102-2024-P2-Q7', '4323102-2024-P2', 7, 1, 'Mesmo pulso: reflexão em extremidade solta.', '{pulsos-reflexao}', '{P-PULSO}', 2, 5, false),
  ('4323102-2024-P2-Q8', '4323102-2024-P2', 8, 0.5, 'Onda estacionária: distância entre nós.', '{ondas-estacionarias}', '{P-ESTAC}', 2, 5, false),
  ('4323102-2024-P2-Q9', '4323102-2024-P2', 9, 0.5, 'Mesma onda: período de um ponto do ventre.', '{ondas-estacionarias}', '{P-ESTAC}', 3, 6, false),
  ('4323102-2024-P2-Q10', '4323102-2024-P2', 10, 0.5, 'Mesma onda: velocidade máxima de um ponto do ventre.', '{ondas-estacionarias}', '{P-ESTAC}', 3, 6, false),
  ('4323102-2024-P2-Q11', '4323102-2024-P2', 11, 1, 'Dois modos consecutivos: frequência do quarto modo.', '{ondas-estacionarias}', '{P-MODOS}', 3, 7, false),
  ('4323102-2024-P2-Q12', '4323102-2024-P2', 12, 1.5, 'Mesma corda: efeito de mudar a tensão no 4º modo.', '{ondas-estacionarias}', '{P-MODOS}', 3, 7, false),
  ('4323102-2023-P2-Q1', '4323102-2023-P2', 1, 0.5, 'Pêndulo oscilando na frequência natural: identificar o regime.', '{mhs-molas,amortecimento}', '{P-REGIME}', 1, 1, false),
  ('4323102-2023-P2-Q2', '4323102-2023-P2', 2, 1, 'Amplitude cai a e^(−1/2) em 10 oscilações: obter γ = b/M.', '{amortecimento}', '{P-DECAIMENTO}', 1, 2, false),
  ('4323102-2023-P2-Q3', '4323102-2023-P2', 3, 1.5, 'Mesmo carro: constante elástica efetiva a partir de ω e γ.', '{amortecimento}', '{P-DECAIMENTO}', 2, 3, false),
  ('4323102-2023-P2-Q4', '4323102-2023-P2', 4, 0.5, 'Placa com mola e amortecedor: ω₀ e γ.', '{amortecimento}', '{P-COEF}', 2, 4, false),
  ('4323102-2023-P2-Q5', '4323102-2023-P2', 5, 0.5, 'Placa supercrítica: expressão da velocidade.', '{amortecimento}', '{P-REGIME}', 2, 5, false),
  ('4323102-2023-P2-Q6', '4323102-2023-P2', 6, 1.5, 'Placa supercrítica: constantes A₀ e B₀ pelas condições iniciais.', '{condicoes-iniciais}', '{P-CI}', 3, 5, false),
  ('4323102-2023-P2-Q7', '4323102-2023-P2', 7, 0.5, 'Força com frequência logo abaixo de ω₀: fase do movimento.', '{forcado-amplitude}', '{P-FASE}', 3, 6, false),
  ('4323102-2023-P2-Q8', '4323102-2023-P2', 8, 1, 'Mesma situação: amplitude na ressonância.', '{forcado-amplitude}', '{P-AMP-MAX}', 3, 7, false),
  ('4323102-2023-P2-Q9', '4323102-2023-P2', 9, 0.5, 'Oscilador crítico forçado: amplitude estacionária.', '{forcado-amplitude}', '{P-AMP}', 4, 8, false),
  ('4323102-2023-P2-Q10', '4323102-2023-P2', 10, 0.5, 'Mesmo oscilador: fase do regime estacionário.', '{forcado-amplitude}', '{P-FASE}', 4, 9, false),
  ('4323102-2023-P2-Q11', '4323102-2023-P2', 11, 1, 'Mesmo oscilador: constante A₀ pela posição inicial.', '{condicoes-iniciais}', '{P-CI}', 4, 9, false),
  ('4323102-2023-P2-Q12', '4323102-2023-P2', 12, 1, 'Mesmo oscilador: constante B₀ pela velocidade inicial.', '{condicoes-iniciais}', '{P-CI}', 4, 10, false),
  ('4323102-2022-P2-Q1', '4323102-2022-P2', 1, 0.5, 'Bloco entre duas molas: força elástica resultante.', '{mhs-molas}', '{P-COEF}', 1, 1, false),
  ('4323102-2022-P2-Q2', '4323102-2022-P2', 2, 0.5, 'Duas molas no mesmo bloco: frequência natural.', '{mhs-molas}', '{P-COEF}', 1, 2, false),
  ('4323102-2022-P2-Q3', '4323102-2022-P2', 3, 1.5, 'Oscilador forçado e amortecido: x(t) no regime estacionário.', '{forcado-amplitude}', '{P-AMP}', 2, 2, false),
  ('4323102-2022-P2-Q4', '4323102-2022-P2', 4, 0.5, 'Curva de ressonância A²(ω): coeficiente de viscosidade pela largura.', '{ressonancia-potencia}', '{P-LARGURA}', 2, 3, false),
  ('4323102-2022-P2-Q5', '4323102-2022-P2', 5, 1, 'Mesma curva: fator de qualidade.', '{ressonancia-potencia}', '{P-LARGURA}', 2, 4, false),
  ('4323102-2022-P2-Q6', '4323102-2022-P2', 6, 1, 'Mesma curva: amplitude da força a partir de A_máx.', '{ressonancia-potencia,forcado-amplitude}', '{P-AMP-MAX}', 3, 5, false),
  ('4323102-2022-P2-Q7', '4323102-2022-P2', 7, 1, 'Onda estacionária no 4º harmônico: comprimento da corda.', '{ondas-estacionarias}', '{P-MODOS}', 3, 5, false),
  ('4323102-2022-P2-Q8', '4323102-2022-P2', 8, 1, 'Mesma corda: tensão para o 2º harmônico com a mesma frequência.', '{ondas-estacionarias}', '{P-MODOS}', 3, 6, false),
  ('4323102-2022-P2-Q9', '4323102-2022-P2', 9, 1, 'Padrão de batimento no espaço: números de onda das duas ondas.', '{batimentos}', '{P-BATIMENTO}', 4, 7, false),
  ('4323102-2022-P2-Q10', '4323102-2022-P2', 10, 1, 'Mesmo batimento: velocidade de grupo.', '{batimentos}', '{P-BATIMENTO}', 4, 8, false),
  ('4323102-2022-P2-Q11', '4323102-2022-P2', 11, 1, 'Mesmo batimento: velocidade de fase.', '{batimentos}', '{P-BATIMENTO}', 4, 8, false),
  ('4323101-2021-P2-Q1', '4323101-2021-P2', 1, 2, 'Oscilador forçado com γ grande: amplitude máxima exata (sem aproximação de amortecimento fraco).', '{forcado-amplitude}', '{P-AMP-MAX}', 1, 1, false),
  ('4323101-2021-P2-Q2', '4323101-2021-P2', 2, 2, 'Três instantâneos de uma onda: tirar λ, T e fase e calcular y(x, t).', '{ondas-progressivas}', '{P-ONDA-GRAF}', 2, 2, false),
  ('4323101-2021-P2-Q3', '4323101-2021-P2', 3, 2, 'Onda estacionária no 3º harmônico: tensão a partir de k, ω e da massa da corda.', '{ondas-estacionarias}', '{P-MODOS}', 2, 3, false),
  ('4323101-2021-P2-Q4', '4323101-2021-P2', 4, 2, 'Ventre do modo fundamental passando pelo equilíbrio: amplitude a partir da velocidade.', '{ondas-estacionarias}', '{P-ESTAC}', 2, 4, false),
  ('4323101-2021-P2-Q5', '4323101-2021-P2', 5, 2, 'Batimento entre dois tubos abertos: comprimento do segundo instrumento.', '{batimentos,tubos-sonoros}', '{P-BATIMENTO}', 3, 5, false);
