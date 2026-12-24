-- Questões do Fuja, geradas por scripts/fujas/questoes.mjs. Não edite à mão: rode o script de novo.
-- Pastas: sistemas-digitais-2/p3.

delete from public.fuja_taxonomies where subject_slug = 'sistemas-digitais-2' and exam = 'p3';
insert into public.fuja_taxonomies (subject_slug, exam, draft, summary, mock_duration_min) values
  ('sistemas-digitais-2', 'p3', true, 'Cada P3 recente tem 3 questões em torno do PoliLEGv8 (LEGv8): programas em assembly e memória, o processador monociclo com uma instrução nova, e componentes/verificação (em 2025, multiciclo e falhas). Os tópicos do último grupo só caíam nas P3 de 2016 a 2019.', null);
insert into public.fuja_topics (subject_slug, exam, slug, name, group_name, position)
select 'sistemas-digitais-2', 'p3', slug, name, group_name, position from (values
  ('asm-simulacao', 'Simulação de programas assembly LEGv8 (registradores, laços, desvios)', 'Programação do PoliLEGv8', 1),
  ('asm-subrotina', 'Sub-rotinas, recursão e pilha (BL, BR, RET, X30, X29)', 'Programação do PoliLEGv8', 2),
  ('codificacao', 'Formatos e codificação binária das instruções (R, I, D, CB, B)', 'Programação do PoliLEGv8', 3),
  ('memoria-bytes', 'Memória de dados byte a byte (doubleword, big endian, LDUR/STUR)', 'Programação do PoliLEGv8', 4),
  ('monociclo-fd', 'Fluxo de dados monociclo: caminhos e multiplexadores', 'Processador PoliLEGv8', 5),
  ('sinais-controle', 'Sinais da unidade de controle (Reg2Loc, ALUSrc, MemtoReg, ALUOp; 0/1/X)', 'Processador PoliLEGv8', 6),
  ('nova-instrucao', 'Inclusão de nova instrução (ADDI, MOVZ, BR, BL, RET)', 'Processador PoliLEGv8', 7),
  ('ula-extensao', 'ULA, flags (N, Z, C, V) e extensão de sinal', 'Processador PoliLEGv8', 8),
  ('multiciclo', 'Processador multiciclo: estágios e registradores intermediários', 'Processador PoliLEGv8', 9),
  ('desempenho', 'Desempenho: ciclos por instrução, tempo de execução, mono × multiciclo', 'Processador PoliLEGv8', 10),
  ('vhdl-componentes', 'VHDL de componentes do processador (banco de registradores, XZR)', 'Verificação', 11),
  ('verificacao-teste', 'Plano de testes, testbench e bancada de testes', 'Verificação', 12),
  ('falhas', 'Depuração de falhas: sinal travado, FMEA', 'Verificação', 13),
  ('rtl-asm', 'Projeto RTL: pseudocódigo, ASM, unidade de controle e fluxo de dados', 'Conteúdo das P3 antigas', 14),
  ('memorias-pld', 'Memórias (ROM, SRAM, DRAM), mapa e decodificação de endereços, PLDs', 'Conteúdo das P3 antigas', 15),
  ('sintese-barramentos', 'Síntese de alto nível, barramentos (AMBA AHB) e interfaces assíncronas', 'Conteúdo das P3 antigas', 16)
) as t (slug, name, group_name, position);
insert into public.fuja_patterns (subject_slug, exam, code, name, recognize, method, position)
select 'sistemas-digitais-2', 'p3', code, name, recognize, method, position from (values
  ('P-SIM-ASM', 'Simular programa assembly', 'Um código LEGv8 (às vezes com o C ao lado) e a pergunta “qual o valor de X… a cada iteração / no final” ou “quantas instruções são executadas”.', 'Monte uma tabela com uma coluna por registrador e uma linha por passagem no topo do laço. Execute instrução a instrução, decidindo cada CBZ pelo valor atual. Conte as voltas pelo registrador que o CBZ testa e não esqueça o último CBZ, o que sai do laço.', 1),
  ('P-PILHA', 'Sub-rotina e pilha', 'BL, BR X30, RET, recursão, X29/SP com SUBI #16 e STUR/LDUR em [X29, #…].', 'BL grava PC + 4 em X30 e desvia; BR X30 volta. Em recursão, X30 e os argumentos que serão usados depois do BL vão para a pilha antes da chamada e voltam depois. Cada chamada desce o ponteiro e sobe na saída: no fim ele volta ao valor inicial; o mínimo é inicial − tamanho do quadro × profundidade.', 2),
  ('P-DECOD', 'Decodificar ou codificar instruções binárias', 'Palavras de 32 bits num testbench ou “mostre o valor dos campos Rn e Rd”.', 'Ache o formato pelo opcode (11 bits R/D, 10 bits I, 8 bits CB, 6 bits B). Corte os campos: R = opcode|Rm|shamt|Rn|Rd (11,5,6,5,5); D = opcode|offset|op2|Rn|Rt (11,9,2,5,5); CB = opcode|offset|Rt (8,19,5); B = opcode|offset (6,26). Offsets são em complemento de 2; desvio = PC + 4·offset.', 3),
  ('P-MEM', 'Memória byte a byte', 'Tabela de bytes por endereço, LDUR/STUR de 8 bytes e “escreva o valor de cada byte”.', 'Uma doubleword ocupa 8 endereços seguidos. Em big endian, o byte de menor endereço é o mais significativo. Escreva o valor em 16 dígitos hexa e distribua dois dígitos por endereço, a partir do endereço base.', 4),
  ('P-CAMINHO', 'Instrução no fluxo de dados monociclo', 'Diagrama do PoliLEGv8 e “marque os sinais dos MUX / os caminhos ativos” para uma instrução.', 'Classe da instrução → sinais: R: Reg2Loc 0, ALUSrc 0, MemtoReg 0, RegWrite 1. LDUR: ALUSrc 1, MemtoReg 1, MemRead 1, RegWrite 1. STUR: Reg2Loc 1, ALUSrc 1, MemWrite 1. CBZ: Reg2Loc 1, Branch 1, ALUOp 01. B: UncondBranch 1. Depois siga os fios com os valores numéricos.', 5),
  ('P-NOVA-INSTR', 'Incluir nova instrução', 'Formato e descrição de uma instrução nova (ADDI, MOVZ, BR, BL, RET) e pedido de mudanças no FD, tabela de sinais e exemplo.', 'Liste o que a instrução faz (de onde vem cada operando, para onde vai o resultado, como fica o PC). Para cada caminho que não existe, um MUX novo com sinal novo que vale 0 nas outras instruções. Sinais de escrita (RegWrite, MemWrite) nunca são X; sinais de seleção cujo resultado é descartado são X.', 6),
  ('P-FLAGS-SE', 'ULA, flags e extensão de sinal', 'Desenho da ULA de 64 bits com ula1bit, ou o bloco Sign-extend, com o pedido de “mostre a implementação”.', 'Extensão de sinal: copie o bit de sinal do campo para todos os bits acima. N = bit 63 do resultado; Z = NOR de todos os bits; C = CarryOut do bit 63; V = CarryIn63 XOR CarryOut63.', 7),
  ('P-VHDL-BUG', 'Achar o erro no VHDL de um componente', 'Código VHDL de um bloco do processador “que tem uma falha não relacionada a bibliotecas”.', 'Compare com a especificação do LEGv8, não com a sintaxe: XZR (registrador 31 lê 0 e não é gravado), escrita só na borda com enable, leitura combinacional. Aponte as linhas e escreva a correção.', 8),
  ('P-PLANO-TESTE', 'Plano de testes', '“Mostre um plano de testes / casos de teste para o testbench” de um circuito.', 'Uma linha por funcionalidade e por caso de canto: reset, cada instrução, operandos negativos, registrador zero, overflow nos dois sentidos, limites do imediato. Cada caso com entrada concreta e saída esperada calculada.', 9),
  ('P-FALHA', 'Sinal travado e FMEA', 'Sintomas de um processador numa FPGA ou tabela de modos de falha (sinal travado em 0/1) por instrução.', 'Para cada sinal, ache as instruções em que o valor correto é o oposto do travado: só elas são afetadas. Enable travado em 1 só estraga se o registrador recebe valor diferente antes de ser lido; travado em 0 estraga toda instrução que precisa daquele registrador.', 10),
  ('P-CICLOS', 'Ciclos e tempo de execução', 'Tabela de estágios (IF, ID, EX, MEM, REGW, PC), tempos por instrução em ps e comparação com o monociclo.', 'Ciclos = soma dos estágios usados (memória: 1 ciclo por byte). Tempo = Σ (nº de instruções de cada tipo × tempo do tipo). Monociclo = nº de instruções × T_mono, com T_mono ≥ instrução mais lenta.', 11),
  ('P-RTL', 'Projeto RTL com UC e FD', 'Algoritmo em pseudocódigo (raiz quadrada, MMC, ordenação) e pedido de ASM, fluxo de dados e sinais de controle.', 'Cada variável vira registrador, cada operação vira bloco (somador, comparador). Escreva o ASM de alto nível, depois troque cada atribuição pelos sinais de carga/seleção e cada teste por um sinal de status do FD.', 12)
) as p (code, name, recognize, method, position);
insert into public.fuja_papers (id, subject_slug, exam, year, duration_min, complementary, statement_path, solution_path, position)
select id, 'sistemas-digitais-2', 'p3', year::smallint, duration_min::smallint, complementary, statement_path, solution_path, position from (values
  ('PCS3225-2025-P3', 2025, 135, false, 'sistemas-digitais-2/p3/PCS3225-2025-P3_enunciado.pdf', 'sistemas-digitais-2/p3/PCS3225-2025-P3_resolucao.pdf', 1),
  ('PCS3225-2024-P3', 2024, 120, false, 'sistemas-digitais-2/p3/PCS3225-2024-P3_enunciado.pdf', 'sistemas-digitais-2/p3/PCS3225-2024-P3_resolucao.pdf', 2),
  ('PCS3225-2023-P3', 2023, null, false, 'sistemas-digitais-2/p3/PCS3225-2023-P3_enunciado.pdf', 'sistemas-digitais-2/p3/PCS3225-2023-P3_resolucao.pdf', 3)
) as p (id, year, duration_min, complementary, statement_path, solution_path, position);
insert into public.fuja_questions (id, paper_id, number, points, summary, topics, patterns, statement_page, solution_page, voided) values
  ('PCS3225-2025-P3-Q1', 'PCS3225-2025-P3', 1, 3.8, 'Incluir BL ou RET no PoliLEGv8 monociclo (fluxo de dados, tabela de sinais com ImmMSB/ImmLSB) e dizer o que muda no multiciclo e em quais fases da UC.', '{nova-instrucao,asm-subrotina,sinais-controle,multiciclo}', '{P-NOVA-INSTR,P-CAMINHO}', 1, 1, false),
  ('PCS3225-2025-P3-Q2', 'PCS3225-2025-P3', 2, 2.8, 'Sinal de controle travado: diagnosticar o defeito da UC do monociclo pelos sintomas de um programa de teste e montar a FMEA de 5 enables do multiciclo.', '{falhas,sinais-controle,multiciclo}', '{P-FALHA}', 3, 5, false),
  ('PCS3225-2025-P3-Q3', 'PCS3225-2025-P3', 3, 3.4, 'Multiciclo: estágios e ciclos por instrução (1 ciclo por byte de memória), contagem de instruções e tempo de dois laços, e T_mono a partir do qual o multiciclo compensa.', '{multiciclo,desempenho}', '{P-CICLOS,P-SIM-ASM}', 5, 7, false),
  ('PCS3225-2024-P3-Q1', 'PCS3225-2024-P3', 1, 3, 'Número triangular iterativo e recursivo em LEGv8: papel de X0, X1, XZR e X30, laço com CBZ/B, BL/BR, pilha com X29 e valor final de X29.', '{asm-subrotina,asm-simulacao}', '{P-PILHA,P-SIM-ASM}', 1, 1, false),
  ('PCS3225-2024-P3-Q2', 'PCS3225-2024-P3', 2, 3.5, 'Escolher entre MOVZ e BR e incluí-la no PoliLEGv8 monociclo: mudanças no fluxo de dados, tabela de sinais de controle (0/1/X), sinal novo e exemplo BR X12 / MOVZ X7, #12.', '{nova-instrucao,sinais-controle,monociclo-fd,codificacao}', '{P-NOVA-INSTR,P-CAMINHO}', 2, 3, false),
  ('PCS3225-2024-P3-Q3', 'PCS3225-2024-P3', 3, 3.5, 'Banco de registradores em VHDL sem XZR; decodificar 10 instruções binárias de uma bancada de testes, contar bytes e prever registradores e memória (big endian).', '{vhdl-componentes,codificacao,memoria-bytes,verificacao-teste}', '{P-DECOD,P-VHDL-BUG,P-MEM}', 4, 6, false),
  ('PCS3225-2023-P3-Q1', 'PCS3225-2023-P3', 1, 3, 'Algoritmo de Euclides por subtrações em C e em assembly do PoliLEG: valores carregados da memória e sequência de X20/X21 no laço.', '{asm-simulacao,memoria-bytes}', '{P-SIM-ASM,P-MEM}', 1, 1, false),
  ('PCS3225-2023-P3-Q2', 'PCS3225-2023-P3', 2, 4, 'PoliLEG monociclo: estado dos registradores e sinais dos MUX na 1ª execução de SUB X21,X21,X20; incluir ADDI X20,X5,#7 (sinais, caminho, Rn e Rd).', '{monociclo-fd,sinais-controle,nova-instrucao,codificacao}', '{P-CAMINHO,P-NOVA-INSTR,P-DECOD}', 2, 3, false),
  ('PCS3225-2023-P3-Q3', 'PCS3225-2023-P3', 3, 3, 'Extensão de sinal de 9 para 64 bits, flags N e C da ULA de 64 bits e plano de testes de uma calculadora ADD/ADDI de 16 bits.', '{ula-extensao,verificacao-teste}', '{P-FLAGS-SE,P-PLANO-TESTE}', 3, 5, false);
