-- Questões do Fuja, geradas por scripts/fujas/questoes.mjs. Não edite à mão: rode o script de novo.
-- Pastas: lab-poo/p3.

delete from public.fuja_taxonomies where subject_slug = 'lab-poo' and exam = 'p3';
insert into public.fuja_taxonomies (subject_slug, exam, draft, summary, mock_duration_min) values
  ('lab-poo', 'p3', true, 'Não achamos P3 de 2021 a 2026. Esta página sai da P3 de 2016; uma prova de 2018 que o Polishare chama de P3, mas cuja capa diz "Prova 1 - 29/08/2018", entra só como material complementar. A prova mistura uma parte dissertativa de completar código (metade da nota) com 7 ou 8 testes de saída de programa e teoria. Provas mais recentes de outras etapas (P1 de 2022, P2 de 2019) mostram o mesmo formato e o conteúdo andando para a frente; veja as tendências do guia.', null);
insert into public.fuja_topics (subject_slug, exam, slug, name, group_name, position)
select 'lab-poo', 'p3', slug, name, group_name, position from (values
  ('excecoes', 'Exceções: throw, try/catch e fluxo', 'Exceções e arquivos', 1),
  ('excecao-propria', 'Classe de exceção própria (herda de runtime_error/logic_error)', 'Exceções e arquivos', 2),
  ('arquivos', 'Arquivos: ifstream/ofstream, eof, fail, bad, good', 'Exceções e arquivos', 3),
  ('stl-list', 'STL: list e iteradores', 'STL', 4),
  ('stl-vector', 'STL: vector, at, back e reverse_iterator', 'STL', 5),
  ('heranca-visibilidade', 'Herança e visibilidade (public, protected, private)', 'Orientação a objetos', 6),
  ('polimorfismo', 'Polimorfismo e métodos virtuais', 'Orientação a objetos', 7),
  ('cast', 'dynamic_cast e static_cast', 'Orientação a objetos', 8),
  ('ciclo-vida', 'Construtor, destrutor, new e delete', 'Orientação a objetos', 9),
  ('estaticos', 'Membros estáticos', 'Orientação a objetos', 10),
  ('encapsulamento', 'Encapsulamento', 'Fundamentos de C++', 11),
  ('namespaces-escopo', 'Namespaces, escopo de nomes e tipos', 'Fundamentos de C++', 12)
) as t (slug, name, group_name, position);
insert into public.fuja_patterns (subject_slug, exam, code, name, recognize, method, position)
select 'lab-poo', 'p3', code, name, recognize, method, position from (values
  ('P-LACUNA', 'Completar o código (lacunas)', 'Código com linhas em branco e um comentário dizendo o que fazer, com o valor de cada lacuna.', 'Leia primeiro os .h e o diagrama de classes: nomes de métodos, tipos e quem herda de quem. Em cada lacuna escreva um comando que compile: tipo certo, -> para ponteiro, ponto e vírgula. Exceção: throw new X("msg") e catch (X *e) { cout << e->what(); delete e; }.', 1),
  ('P-SAIDA', 'Qual a saída do programa', '"Quais são as saídas geradas no console?" com um main curto usando list, vector, namespaces ou atributos.', 'Desenhe a estrutura (lista ou vetor) e atualize a cada linha. Anote o que cada cout imprime, com vírgulas e espaços. Cuidado com push_front (inverte), reverse_iterator (inverte), int/int (trunca) e com iterador pego antes de inserir.', 2),
  ('P-EXC-FLUXO', 'Seguir o fluxo de uma exceção', 'Funções que fazem throw e um main com try e vários catch; pede a saída ou a afirmação incorreta.', 'Marque onde cada throw acontece. Do throw, pule direto para o primeiro catch compatível subindo a pilha; o resto do try não roda. Sem catch compatível: terminate. Veja se há delete do objeto lançado com new.', 3),
  ('P-AFIRM', 'Julgar afirmações I–IV', 'Afirmações numeradas sobre teoria (visibilidade, virtual, casts, arquivos) e alternativas do tipo "somente I e II".', 'Julgue cada uma sozinha. Procure a palavra trocada: upcasting/downcasting, ponteiro/objeto, compilação/execução, public/private por padrão. Uma F elimina várias alternativas.', 4),
  ('P-INCORRETA', 'Achar a afirmação incorreta (teoria)', '"Indique a afirmação incorreta" com cinco parágrafos longos de teoria.', 'Em geral só uma frase de um parágrafo está errada (ordem dos destrutores, estático sem objeto). Leia até o fim de cada alternativa antes de aceitar.', 5),
  ('P-BUG', 'Achar o erro do programa', 'Programa com saída errada mostrada (ex.: número repetido no arquivo) e alternativas com correções.', 'Simule o caso que dá errado, em geral a última volta do laço. Em leitura de arquivo, a regra é testar a própria leitura: if (arq >> x) ou while (arq >> x).', 6)
) as p (code, name, recognize, method, position);
insert into public.fuja_papers (id, subject_slug, exam, year, duration_min, complementary, statement_path, solution_path, position)
select id, 'lab-poo', 'p3', year::smallint, duration_min::smallint, complementary, statement_path, solution_path, position from (values
  ('PCS3111-2018-P3', 2018, 100, true, 'lab-poo/p3/PCS3111-2018-P3_enunciado.pdf', 'lab-poo/p3/PCS3111-2018-P3_resolucao.pdf', 1),
  ('PCS3111-2016-P3', 2016, null, false, 'lab-poo/p3/PCS3111-2016-P3_enunciado.pdf', 'lab-poo/p3/PCS3111-2016-P3_resolucao.pdf', 2)
) as p (id, year, duration_min, complementary, statement_path, solution_path, position);
insert into public.fuja_questions (id, paper_id, number, points, summary, topics, patterns, statement_page, solution_page, voided) values
  ('PCS3111-2018-P3-Q1', 'PCS3111-2018-P3', 1, 5.1, 'Urna Eletrônica: completar construtor com try/catch, votar com dynamic_cast, boletim com vector e iterador, leitura do arquivo e throw.', '{excecoes,excecao-propria,arquivos,cast,stl-list,stl-vector}', '{P-LACUNA}', 1, 1, false),
  ('PCS3111-2018-P3-Q2', 'PCS3111-2018-P3', 2, 0.7, 'Teste 1: leitura de arquivo que duplica o último número (lê sem testar se a leitura deu certo).', '{arquivos}', '{P-BUG}', 6, 7, false),
  ('PCS3111-2018-P3-Q3', 'PCS3111-2018-P3', 3, 0.7, 'Teste 2: classe com atributo chamado cout; qual cout cada linha usa.', '{namespaces-escopo,encapsulamento}', '{P-SAIDA}', 7, 9, false),
  ('PCS3111-2018-P3-Q4', 'PCS3111-2018-P3', 4, 0.7, 'Teste 3: f1(2) lança out_of_range logo na primeira chamada; o resto do try é pulado.', '{excecoes}', '{P-EXC-FLUXO}', 8, 11, false),
  ('PCS3111-2018-P3-Q5', 'PCS3111-2018-P3', 5, 0.7, 'Teste 4: o que os membros de uma classe derivada podem acessar da base.', '{heranca-visibilidade}', '{P-INCORRETA}', 9, 12, false),
  ('PCS3111-2018-P3-Q6', 'PCS3111-2018-P3', 6, 0.7, 'Teste 5: vector de ponteiros para Produto com back, at, [ ], pop_back e iterador.', '{stl-vector,ciclo-vida}', '{P-SAIDA}', 9, 13, false),
  ('PCS3111-2018-P3-Q7', 'PCS3111-2018-P3', 7, 0.7, 'Teste 6: list com push/pop e find; iterador pego com a lista ainda vazia.', '{stl-list}', '{P-SAIDA}', 10, 14, false),
  ('PCS3111-2018-P3-Q8', 'PCS3111-2018-P3', 8, 0.7, 'Teste 7: método virtual (ligação dinâmica) vs não virtual (ligação estática) chamado por ponteiro.', '{polimorfismo}', '{P-AFIRM}', 10, 15, false),
  ('PCS3111-2016-P3-Q1', 'PCS3111-2016-P3', 1, 2, 'Completar programa que lê arquivo de consumidores e lança FileMissingError e FileFormatError.', '{excecao-propria,excecoes,arquivos}', '{P-LACUNA}', 1, 1, false),
  ('PCS3111-2016-P3-Q2', 'PCS3111-2016-P3', 2, 3.2, 'list e vector de ASCII: saídas com iterador e reverse_iterator, separar pares/ímpares e vogais/consoantes.', '{stl-list,stl-vector}', '{P-SAIDA}', 5, 6, false),
  ('PCS3111-2016-P3-Q3', 'PCS3111-2016-P3', 3, 0.6, 'Teste 1: percorrer uma list de end() até begin() com iter--.', '{stl-list}', '{P-SAIDA}', 8, 10, false),
  ('PCS3111-2016-P3-Q4', 'PCS3111-2016-P3', 4, 0.6, 'Teste 2: bad, fail, eof e good em ofstream/ifstream.', '{arquivos}', '{P-AFIRM}', 8, 11, false),
  ('PCS3111-2016-P3-Q5', 'PCS3111-2016-P3', 5, 0.6, 'Teste 3: afirmação incorreta sobre herança (atributo estático, redefinição, substituição, sobrecarga).', '{estaticos,heranca-visibilidade,polimorfismo}', '{P-INCORRETA}', 9, 12, false),
  ('PCS3111-2016-P3-Q6', 'PCS3111-2016-P3', 6, 0.6, 'Teste 4: encapsulamento, protected vs private e visibilidade padrão de class.', '{encapsulamento,heranca-visibilidade}', '{P-AFIRM}', 9, 13, false),
  ('PCS3111-2016-P3-Q7', 'PCS3111-2016-P3', 7, 0.6, 'Teste 5: namespaces X e Y; divisão int/int e int/float.', '{namespaces-escopo}', '{P-SAIDA}', 10, 14, false),
  ('PCS3111-2016-P3-Q8', 'PCS3111-2016-P3', 8, 0.6, 'Teste 6: afirmação incorreta sobre construtores, destrutores e alocação dinâmica.', '{ciclo-vida,heranca-visibilidade}', '{P-INCORRETA}', 10, 15, false),
  ('PCS3111-2016-P3-Q9', 'PCS3111-2016-P3', 9, 0.6, 'Teste 7: exceção invalid_argument lançada em função interna; programa com e sem try/catch.', '{excecoes}', '{P-EXC-FLUXO}', 11, 16, false),
  ('PCS3111-2016-P3-Q10', 'PCS3111-2016-P3', 10, 0.6, 'Teste 8: dynamic_cast vs static_cast num downcast de A para B1/B2.', '{cast,polimorfismo}', '{P-AFIRM}', 12, 18, false);
