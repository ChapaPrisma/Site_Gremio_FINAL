-- Questões do Fuja, geradas por scripts/fujas/questoes.mjs. Não edite à mão: rode o script de novo.
-- Pastas: sistemas-digitais-1/p3.

delete from public.fuja_taxonomies where subject_slug = 'sistemas-digitais-1' and exam = 'p3';
insert into public.fuja_taxonomies (subject_slug, exam, draft, summary, mock_duration_min) values
  ('sistemas-digitais-1', 'p3', true, 'Cada P3 recente tem 3 questões, uma de cada bloco: máquina de estados (com VHDL), registradores e contadores com temporização, e projeto RTL (ASM + fluxo de dados).', null);
insert into public.fuja_topics (subject_slug, exam, slug, name, group_name, position)
select 'sistemas-digitais-1', 'p3', slug, name, group_name, position from (values
  ('mef-analise', 'Análise de MEF (circuito ou VHDL → tabela e diagrama)', 'Máquinas de estados', 1),
  ('mef-modelagem', 'Modelagem de MEF a partir do enunciado (Moore/Mealy)', 'Máquinas de estados', 2),
  ('mef-sintese', 'Síntese de MEF com flip-flops D (codificação, excitação, Karnaugh)', 'Máquinas de estados', 3),
  ('vhdl-mef', 'VHDL de MEF (process de estado, when/else, with/select)', 'VHDL', 4),
  ('vhdl-registrador', 'VHDL de registradores e contadores (rising_edge, concatenação, unsigned)', 'VHDL', 5),
  ('flipflops', 'Latches e flip-flops (tabelas, reset/clear síncrono e assíncrono)', 'Blocos sequenciais', 6),
  ('registradores', 'Registradores de deslocamento e carga paralela', 'Blocos sequenciais', 7),
  ('contadores', 'Contadores, relógios e divisores de frequência', 'Blocos sequenciais', 8),
  ('carta-tempos', 'Cartas de tempo e planos de teste', 'Blocos sequenciais', 9),
  ('asm-uc', 'Diagrama ASM e unidade de controle', 'Projeto RTL (UC + FD)', 10),
  ('fluxo-dados', 'Fluxo de dados: MUX, registradores com enable, sinais de controle', 'Projeto RTL (UC + FD)', 11),
  ('rom-memoria', 'ROM como tabela e dimensionamento de memória', 'Projeto RTL (UC + FD)', 12),
  ('combinacional', 'Blocos combinatórios MSI (decodificador, MUX, codificador, comparador, somador)', 'Combinacional (P3 antigas)', 13),
  ('codigos', 'Códigos e aritmética (BCD, Gray, paridade, Hamming, complemento de 2)', 'Combinacional (P3 antigas)', 14)
) as t (slug, name, group_name, position);
insert into public.fuja_patterns (subject_slug, exam, code, name, recognize, method, position)
select 'sistemas-digitais-1', 'p3', code, name, recognize, method, position from (values
  ('P-MEF-ANALISE', 'Analisar MEF dada', 'Dão o circuito ou um VHDL estrutural (port map de flip-flops) e pedem tabela de transição, diagrama e se é Moore ou Mealy.', 'Escreva as equações de D de cada flip-flop e simplifique (XOR repetido se cancela). Para cada estado e cada entrada, calcule o próximo estado; a saída depende só do estado? Moore. Desenhe o diagrama a partir da tabela.', 1),
  ('P-MEF-PROJETO', 'Projetar MEF a partir de um texto', 'Uma história (jogo, esteira, sensor) e o pedido de diagrama de Moore, tabela de transição e equações com flip-flops D.', 'Liste o que o circuito precisa lembrar do passado; cada combinação vira um estado. Desenhe todas as setas para todas as entradas. Codifique (siga a codificação dada), monte a tabela de excitação (D = próximo estado), mande estados espúrios para o inicial e minimize por Karnaugh.', 2),
  ('P-VHDL-MEF', 'Completar VHDL de MEF', 'Código com process (reset, clock) já pronto e lacunas no next_s (when/else) ou na saída (with/select), às vezes com alternativas por lacuna.', 'Descubra o significado de cada estado pelas linhas já preenchidas. Para cada estado e entrada, aplique a regra e escreva o destino. Saída de Moore: depende só do estado; liste em with/select os estados que dão cada código.', 3),
  ('P-VHDL-REG', 'Completar VHDL de registrador ou contador', 'Entidade com load/enable/op e um sinal interno (intR, internal, cont) para completar dentro do process.', 'Tudo dentro de if rising_edge(clk). Teste os controles na ordem de prioridade (reset assíncrono fora do teste de borda; depois load, depois enable). Monte deslocamentos e trocas com fatias e &; conte com unsigned (+1/−1). Escreva só no sinal interno; a porta out recebe o interno fora do process.', 4),
  ('P-MSI-SEQ', 'Projetar com contador ou registrador pronto', 'Dão um CI ou bloco (contador de 6 bits, 74175, deslocador) e pedem relógio, divisor, detector de borda, shift-register ou contador com portas.', 'Identifique se CLR/RST é síncrono ou assíncrono e o nível ativo. Para parar em N, detecte N com AND dos bits em 1 (decodificação parcial basta se valores maiores nunca ocorrem). Para carga + deslocamento, use MUX 2:1 na frente de cada D. Para contar, ligue Q + 1 de volta em D.', 5),
  ('P-CARTA', 'Carta de tempos e plano de testes', 'Formas de onda para completar ou tabela de casos de teste ciclo a ciclo.', 'Marque as bordas ativas. Amostre as entradas só nelas (pulsos entre bordas somem). Atualize registradores e estado borda a borda e desenhe a saída mudando logo após a borda. Siga a convenção das linhas já preenchidas.', 6),
  ('P-ASM-UC', 'Completar o ASM da unidade de controle', 'Diagrama ASM com estados e decisões em branco (A1, B1, X, Y, C1, O1…), com UC e FD em bordas opostas.', 'Para cada estado, escreva os sinais de Moore que fazem a operação do nome do estado. Para as decisões, crie no FD um sinal de condição (comparador) e diga o que ele significa. Ligue as setas “?” de volta à decisão que reavalia o pedido.', 7),
  ('P-FD-CONTROLE', 'Fluxo de dados e sinais de controle', 'Diagrama de registradores, MUX e somador, e uma tabela de Sel/enable por estado do ASM.', 'Siga o caminho até o somador para descobrir quem é cada registrador. Em cada estado, enable = 1 só no registrador que o ASM atribui; os outros ficam em 0 (mantêm). Sel importa só quando algo é gravado; senão X.', 8),
  ('P-ROM', 'ROM como tabela', 'Pedem tamanho da ROM (endereço, palavra, capacidade) e o conteúdo de um endereço.', 'Bits de endereço = soma dos bits das entradas. Palavra = ⌈log2(maior valor + 1)⌉. Capacidade = 2^n × palavra. Conteúdo = a função aplicada aos campos do endereço.', 9)
) as p (code, name, recognize, method, position);
insert into public.fuja_papers (id, subject_slug, exam, year, duration_min, complementary, statement_path, solution_path, position)
select id, 'sistemas-digitais-1', 'p3', year::smallint, duration_min::smallint, complementary, statement_path, solution_path, position from (values
  ('PCS3115-2026-P3', 2026, 120, false, 'sistemas-digitais-1/p3/PCS3115-2026-P3_enunciado.pdf', 'sistemas-digitais-1/p3/PCS3115-2026-P3_resolucao.pdf', 1),
  ('PCS3115-2025-P3', 2025, null, false, 'sistemas-digitais-1/p3/PCS3115-2025-P3_enunciado.pdf', 'sistemas-digitais-1/p3/PCS3115-2025-P3_resolucao.pdf', 2),
  ('PCS3115-2024-P3', 2024, 120, false, 'sistemas-digitais-1/p3/PCS3115-2024-P3_enunciado.pdf', 'sistemas-digitais-1/p3/PCS3115-2024-P3_resolucao.pdf', 3),
  ('PCS3115-2022-P3', 2022, null, false, 'sistemas-digitais-1/p3/PCS3115-2022-P3_enunciado.pdf', 'sistemas-digitais-1/p3/PCS3115-2022-P3_resolucao.pdf', 4)
) as p (id, year, duration_min, complementary, statement_path, solution_path, position);
insert into public.fuja_questions (id, paper_id, number, points, summary, topics, patterns, statement_page, solution_page, voided) values
  ('PCS3115-2026-P3-Q1', 'PCS3115-2026-P3', 1, 2.8, 'Micro-ondas: detector de borda com deslocador (carta de tempos), divisor 60 Hz → 1 Hz com contador e FF D, e timer decrescente em VHDL com lacunas.', '{registradores,contadores,carta-tempos,vhdl-registrador}', '{P-MSI-SEQ,P-CARTA,P-VHDL-REG}', 1, 1, false),
  ('PCS3115-2026-P3-Q2', 'PCS3115-2026-P3', 2, 3.7, 'Drone semeador: ler o ASM (sinais B–F), identificar registradores do fluxo de dados, lógica do comparador, sinais de controle e plano de testes.', '{asm-uc,fluxo-dados,carta-tempos}', '{P-FD-CONTROLE,P-ASM-UC,P-CARTA}', 3, 4, false),
  ('PCS3115-2026-P3-Q3', 'PCS3115-2026-P3', 3, 3.5, 'Esteira com sensor S e garra G: MEF de Moore com 4 estados, tabela de transição e equações com FF D.', '{mef-modelagem,mef-sintese}', '{P-MEF-PROJETO}', 5, 8, false),
  ('PCS3115-2025-P3-Q1', 'PCS3115-2025-P3', 1, 3.3, 'Esteira de minério: lacunas em VHDL de registrador circular e de MEF de Moore que detecta 11 (e depois também 00).', '{vhdl-registrador,registradores,vhdl-mef,mef-modelagem}', '{P-VHDL-MEF,P-VHDL-REG}', 1, 1, false),
  ('PCS3115-2025-P3-Q2', 'PCS3115-2025-P3', 2, 3, 'RS-232C: carta de tempos de um caractere com paridade ímpar, transmissão com registrador de deslocamento de 11 bits e controle por contador.', '{carta-tempos,registradores,contadores,codigos}', '{P-CARTA,P-MSI-SEQ}', 2, 3, false),
  ('PCS3115-2025-P3-Q3', 'PCS3115-2025-P3', 3, 3.7, 'Volume de um filtro: ROM para R²h, multiplicação por 3,125 com deslocamentos, sinais de controle do FD e ASM de alarme cheio/vazio.', '{rom-memoria,asm-uc,fluxo-dados}', '{P-FD-CONTROLE,P-ROM,P-ASM-UC}', 4, 6, false),
  ('PCS3115-2024-P3-Q1', 'PCS3115-2024-P3', 1, 3.5, 'Jokempô: MEF de Moore com 3 estados e FF D (tabelas e equações) e MEF de 6 estados em VHDL com lacunas.', '{mef-modelagem,mef-sintese,vhdl-mef}', '{P-MEF-PROJETO,P-VHDL-MEF}', 1, 1, false),
  ('PCS3115-2024-P3-Q2', 'PCS3115-2024-P3', 2, 3, '74175 (4 FF D, CLR assíncrono): explicar, montar shift-register à direita com 74157 e contador síncrono com 7483.', '{flipflops,registradores,contadores}', '{P-MSI-SEQ}', 2, 4, false),
  ('PCS3115-2024-P3-Q3', 'PCS3115-2024-P3', 3, 3.5, 'Dominó: registrador de 9 bits P|D1|D0 em VHDL (zera, gira, carrega, desloca) e ASM da UC que testa e descarta peças.', '{vhdl-registrador,registradores,asm-uc,fluxo-dados}', '{P-ASM-UC,P-VHDL-REG}', 4, 6, false),
  ('PCS3115-2022-P3-Q1', 'PCS3115-2022-P3', 1, 3, 'MEF em VHDL estrutural (2 FF D): tabela, diagrama, Moore/Mealy e reescrita comportamental com when/else.', '{mef-analise,vhdl-mef,flipflops}', '{P-MEF-ANALISE,P-VHDL-MEF}', 1, 1, false),
  ('PCS3115-2022-P3-Q2', 'PCS3115-2022-P3', 2, 3.5, 'Relógio 00:00–23:59 com dois contadores de 6 bits (CLR síncrono), somador em ROM e detector de múltiplo de 8.', '{contadores,rom-memoria,combinacional}', '{P-MSI-SEQ,P-ROM}', 2, 4, false),
  ('PCS3115-2022-P3-Q3', 'PCS3115-2022-P3', 3, 3.5, 'Contador bidirecional de 32 bits em VHDL (load, count, plus) e ASM da UC que trava a contagem entre min e max.', '{vhdl-registrador,asm-uc,fluxo-dados,contadores}', '{P-ASM-UC,P-VHDL-REG}', 3, 5, false);
