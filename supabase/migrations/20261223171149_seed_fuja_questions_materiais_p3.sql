-- Questões do Fuja, geradas por scripts/fujas/questoes.mjs. Não edite à mão: rode o script de novo.
-- Pastas: materiais/p3.

delete from public.fuja_taxonomies where subject_slug = 'materiais' and exam = 'p3';
insert into public.fuja_taxonomies (subject_slug, exam, draft, summary, mock_duration_min) values
  ('materiais', 'p3', true, 'A P3 cobre o fim do programa: propriedades mecânicas II, propriedades térmicas e ópticas, degradação (corrosão e desgaste) e seleção de materiais. Não achamos P3 de 2021 a 2026: esta página sai de uma coletânea antiga e sem data de 10 questões de P3, mais 1 questão de P3 citada por um veterano.', null);
insert into public.fuja_topics (subject_slug, exam, slug, name, group_name, position)
select 'materiais', 'p3', slug, name, group_name, position from (values
  ('fluencia', 'Fluência', 'Propriedades mecânicas II', 1),
  ('impacto-transicao', 'Impacto Charpy e transição dúctil-frágil', 'Propriedades mecânicas II', 2),
  ('fratura-fadiga', 'Fratura e fadiga', 'Propriedades mecânicas II', 3),
  ('termicas', 'Propriedades térmicas (capacidade, condução, dilatação)', 'Térmicas e ópticas', 4),
  ('opticas', 'Propriedades ópticas (fóton, cor, transparência)', 'Térmicas e ópticas', 5),
  ('corrosao-eletroquimica', 'Corrosão eletroquímica (ânodo, cátodo, pilha)', 'Degradação', 6),
  ('formas-corrosao', 'Formas de corrosão (CST, pite, galvânica…)', 'Degradação', 7),
  ('desgaste', 'Desgaste (abrasão, erosão, cavitação)', 'Degradação', 8),
  ('degradacao-polimeros', 'Degradação de polímeros', 'Degradação', 9),
  ('ashby', 'Diagramas de Ashby e índices de mérito', 'Seleção de materiais', 10),
  ('ciclo-vida', 'Ciclo de vida e energia incorporada', 'Seleção de materiais', 11)
) as t (slug, name, group_name, position);
insert into public.fuja_patterns (subject_slug, exam, code, name, recognize, method, position)
select 'materiais', 'p3', code, name, recognize, method, position from (values
  ('P-DEF', 'Mecanismo pela definição', '"O desgaste por X é provocado:" ou "para que ocorra corrosão é necessário:". As alternativas erradas são definições certas de outros mecanismos.', 'Antes de ler as alternativas, diga a definição de cabeça. Depois dê nome a cada alternativa (abrasão, erosão, cavitação, passivação…) e fique com a que bate. Desconfie de "somente" e "sempre".', 1),
  ('P-AFIRM', 'Julgar afirmações I, II, III', 'Três afirmações numeradas e alternativas do tipo "apenas I e III são verdadeiras".', 'Julgue cada afirmação sozinha, marque V ou F ao lado. Comece pela que você tem mais certeza: uma única F já elimina metade das alternativas. Só no fim leia as alternativas.', 2),
  ('P-INCORRETA', 'Achar a alternativa incorreta', 'O enunciado pede a incorreta (às vezes sublinhado).', 'Sublinhe "incorreta". Marque V/F em cada alternativa e procure a única F. Absolutos ("sempre", "deve", "nunca") são os primeiros suspeitos.', 3),
  ('P-CHARPY', 'Ler curva de impacto × temperatura', 'Gráfico de energia absorvida (J) contra temperatura, várias curvas de materiais.', 'A transição dúctil-frágil é onde a curva sobe forte (meio da subida, entre os patamares). Para "mais frágil/mais dúctil à temperatura ambiente", leia as curvas em 20–25 °C. Curva quase plana (ex.: alumínio, CFC) = sem transição.', 4),
  ('P-ASHBY', 'Ler diagrama de Ashby', 'Mapa log-log com bolhas de materiais (ex.: resistência × custo por volume) e linhas tracejadas de projeto.', 'Eixos em escala log: cada divisão é ×10. Leia o centro de cada bolha nos dois eixos. Razão parecida = bolhas na mesma linha de inclinação 1. "Ordens de grandeza" = conte divisões. Compare uma frase da alternativa de cada vez.', 5),
  ('P-FLUENCIA-VIDA', 'Vida em fluência no estágio II', 'Comprimento inicial, comprimento limite e taxa de deformação constante (estágio II, em s⁻¹).', 'Δε = (L_lim − L0)/L0. Tempo t = Δε / (dε/dt). Converta segundos para a unidade das alternativas com o dado da prova.', 6),
  ('P-FOTON', 'Energia e frequência do fóton', 'Comprimento de onda em nm e constantes h e c dados; pergunta energia, frequência ou cor.', 'E = hc/λ e ν = c/λ: λ menor = mais energia e mais frequência. hc ≈ 1240 eV·nm. Visível: 400 nm (violeta, ≈ 3,1 eV) a 700 nm (vermelho, ≈ 1,8 eV).', 7)
) as p (code, name, recognize, method, position);
insert into public.fuja_papers (id, subject_slug, exam, year, duration_min, complementary, statement_path, solution_path, position)
select id, 'materiais', 'p3', year::smallint, duration_min::smallint, complementary, statement_path, solution_path, position from (values
  ('PMT3100-antigas-P3', null, null, false, 'materiais/p3/PMT3100-antigas-P3_enunciado.pdf', 'materiais/p3/PMT3100-antigas-P3_resolucao.pdf', 1)
) as p (id, year, duration_min, complementary, statement_path, solution_path, position);
insert into public.fuja_questions (id, paper_id, number, points, summary, topics, patterns, statement_page, solution_page, voided) values
  ('PMT3100-antigas-P3-Q1', 'PMT3100-antigas-P3', 1, 1, 'O que provoca o desgaste por abrasão.', '{desgaste}', '{P-DEF}', 1, 1, false),
  ('PMT3100-antigas-P3-Q2', 'PMT3100-antigas-P3', 2, 1, 'Condição necessária para a corrosão de um metal em meio aquoso condutor.', '{corrosao-eletroquimica}', '{P-DEF}', 1, 2, false),
  ('PMT3100-antigas-P3-Q3', 'PMT3100-antigas-P3', 3, 1, 'V ou F: cavitação, corrosão sob tensão e degradação de polímeros.', '{desgaste,formas-corrosao,degradacao-polimeros}', '{P-AFIRM,P-DEF}', 1, 2, false),
  ('PMT3100-antigas-P3-Q4', 'PMT3100-antigas-P3', 4, 1, 'V ou F: efeito da temperatura, da tensão e da estrutura cristalina na resistência à fluência.', '{fluencia}', '{P-AFIRM}', 2, 3, false),
  ('PMT3100-antigas-P3-Q5', 'PMT3100-antigas-P3', 5, 1, 'Energia incorporada e emissão de CO₂: achar a afirmação incorreta.', '{ciclo-vida}', '{P-INCORRETA}', 2, 4, false),
  ('PMT3100-antigas-P3-Q6', 'PMT3100-antigas-P3', 6, 1, 'Diagrama de Ashby resistência × custo por volume: qual comparação é verdadeira.', '{ashby}', '{P-ASHBY}', 2, 5, false),
  ('PMT3100-antigas-P3-Q7', 'PMT3100-antigas-P3', 7, 1, 'Curvas Charpy de quatro materiais: achar a afirmação incorreta sobre transição dúctil-frágil.', '{impacto-transicao}', '{P-CHARPY,P-INCORRETA}', 3, 6, false),
  ('PMT3100-antigas-P3-Q8', 'PMT3100-antigas-P3', 8, 1, 'Peça de 10,0 cm que pode chegar a 10,1 cm com taxa de fluência de 10⁻⁹ s⁻¹: tempo de vida.', '{fluencia}', '{P-FLUENCIA-VIDA}', 4, 8, false),
  ('PMT3100-antigas-P3-Q9', 'PMT3100-antigas-P3', 9, 1, 'V ou F: poros e condutividade de cerâmicas, capacidade térmica, condução por fônons e elétrons.', '{termicas}', '{P-AFIRM}', 4, 9, false),
  ('PMT3100-antigas-P3-Q10', 'PMT3100-antigas-P3', 10, 1, 'Luz visível de 400 a 700 nm: energia do fóton violeta e comparação com o vermelho.', '{opticas}', '{P-FOTON,P-AFIRM}', 4, 10, false),
  ('PMT3100-antigas-P3-Q11', 'PMT3100-antigas-P3', 11, 1, 'O que provoca o desgaste por cavitação.', '{desgaste}', '{P-DEF}', 5, 11, false);
