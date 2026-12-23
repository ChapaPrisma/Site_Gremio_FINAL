-- Questões do Fuja, geradas por scripts/fujas/questoes.mjs. Não edite à mão: rode o script de novo.
-- Pastas: algoritmos-ed/p3.

delete from public.fuja_taxonomies where subject_slug = 'algoritmos-ed' and exam = 'p3';
insert into public.fuja_taxonomies (subject_slug, exam, draft, summary, mock_duration_min) values
  ('algoritmos-ed', 'p3', true, 'Nas P3 de 2023 a 2025, a prova cobre o fim do programa: grafos (buscas, ciclos, ordenação topológica, árvore geradora mínima, Dijkstra), árvores binárias e Huffman. Os tópicos de ordenação, heap, complexidade e programação dinâmica só aparecem nas P3 de 2016 e 2017 e ficam no mapa para mostrar essa mudança.', null);
insert into public.fuja_topics (subject_slug, exam, slug, name, group_name, position)
select 'algoritmos-ed', 'p3', slug, name, group_name, position from (values
  ('representacao', 'Representação e propriedades de grafos', 'Grafos: fundamentos', 1),
  ('modelagem', 'Modelar um problema como grafo', 'Grafos: fundamentos', 2),
  ('bfs', 'Busca em largura (BFS)', 'Grafos: buscas', 3),
  ('dfs', 'Busca em profundidade (DFS) e cores', 'Grafos: buscas', 4),
  ('ciclo-topologica', 'Ciclos e ordenação topológica', 'Grafos: buscas', 5),
  ('mst', 'Árvore geradora mínima (Prim e Kruskal)', 'Grafos: otimização', 6),
  ('dijkstra', 'Caminho mínimo (Dijkstra)', 'Grafos: otimização', 7),
  ('abb', 'Árvore binária de busca (ABB)', 'Árvores', 8),
  ('percursos', 'Percursos em árvore (pré, simétrica, pós)', 'Árvores', 9),
  ('huffman', 'Código de Huffman', 'Árvores', 10),
  ('pilha-fila', 'Pilhas e filas dentro de algoritmos', 'Estruturas e métodos', 11),
  ('heap', 'Heap e fila de prioridade', 'Estruturas e métodos', 12),
  ('ordenacao', 'Algoritmos de ordenação', 'Estruturas e métodos', 13),
  ('complexidade', 'Complexidade e recorrências', 'Estruturas e métodos', 14),
  ('prog-dinamica', 'Programação dinâmica', 'Estruturas e métodos', 15),
  ('metodos', 'Métodos de projeto (guloso, dividir e conquistar)', 'Estruturas e métodos', 16)
) as t (slug, name, group_name, position);
insert into public.fuja_patterns (subject_slug, exam, code, name, recognize, method, position)
select 'algoritmos-ed', 'p3', code, name, recognize, method, position from (values
  ('P-BFS', 'Simular BFS', 'Pedem pred de um vértice, altura da árvore BFS, distância em saltos ou a ordem em que os vértices ficam pretos.', 'Liste as adjacências na ordem pedida (numérica ou alfabética). Fila: tira o primeiro, descobre os vizinhos BRANCOS (pred = u, dist = dist(u) + 1), pinta u de PRETO. Num dígrafo, siga só o sentido das setas; quem não é descoberto fica com pred = NIL.', 1),
  ('P-DFS', 'Simular DFS com cores', 'Pedem a altura da árvore DFS, a ordem dos pretos ou as cores num instante (por exemplo, no return True).', 'Recursão: pinta u de CINZA, desce no menor vizinho BRANCO, só pinta de PRETO quando acaba a lista. Anote a pilha de recursão: os CINZA no instante pedido são exatamente os que estão nela.', 2),
  ('P-TOPO', 'Ciclos e ordenação topológica', 'Perguntam se uma sequência é ordenação topológica, ou que operação deixa um dígrafo sem ciclo.', 'Liste as arestas u → v. Uma ordem é válida se u vem antes de v em todas. Existe ordenação topológica se e só se não há ciclo: ache os ciclos e veja se a operação quebra todos.', 3),
  ('P-MST', 'Árvore geradora mínima', 'Pedem custo da MST, a ordem de inserção das arestas no conjunto A, a primeira aresta rejeitada ou o peso do que ficou fora.', 'Kruskal: ordene por peso (empate pela ordem pedida) e aceite a aresta se não fechar ciclo, até ter |V| − 1. Prim: extraia sempre a menor chave e grave (menor, menor.adjacente). Confira: o peso é o mesmo pelos dois.', 4),
  ('P-DIJK', 'Rodar Dijkstra', 'Pedem distâncias mínimas, predecessores ou o caminho reconstruído a partir de pred.', 'Tabela com caminho e predecessor de cada vértice. Extraia a menor distância, relaxe os vizinhos (atualize se peso + caminho(menor) for menor). Para o caminho, siga pred do destino até a origem.', 5),
  ('P-ABB', 'Montar uma ABB por inserção', 'Dão uma sequência de chaves e pedem altura, nível, folhas, nós com um filho, ou qual vetor gera certa forma.', 'Insira na ordem: menor à esquerda, maior à direita. Desenhe a árvore inteira antes de responder. Altura em arestas, raiz no nível 0. A ordem simétrica sai sempre crescente.', 6),
  ('P-PERC', 'Percursos de árvore', 'Pedem o k-ésimo elemento de um percurso, ou quais palavras preenchem nós para um percurso ler um texto.', 'Pré: raiz, esquerda, direita. Simétrica: esquerda, raiz, direita. Pós: esquerda, direita, raiz. Escreva a sequência inteira, numere e confira com os nós já preenchidos.', 7),
  ('P-HUFF', 'Árvore de Huffman', 'Dão frequências (ou um texto, ou uma regra) e pedem códigos, número de bits ou a decodificação de uma sequência.', 'Calcule as frequências. Junte sempre as duas menores (empate: a regra do enunciado). Rotule pela convenção dada (1 para a esquerda ou 1 para o mais frequente). Decodifique lendo da esquerda: o código é livre de prefixo.', 8),
  ('P-TRACE', 'Rastrear um pseudocódigo novo', 'Aparece um algoritmo modificado (com pilha, com tmp, com variante de Dijkstra) e perguntam o estado de uma variável.', 'Monte uma tabela com as variáveis e uma linha por iteração. Siga as condições ao pé da letra, inclusive os else e os testes de finalizado. Não assuma que o algoritmo está correto.', 9),
  ('P-LACUNA', 'Completar pseudocódigo', 'O pseudocódigo tem lacunas (cores, True/False, chamadas recursivas) e pedem o que vai em cada uma.', 'Lembre o algoritmo da folha e o papel de cada cor. Teste a versão completada num exemplo mínimo (um triângulo dirigido e um DAG de 3 vértices).', 10),
  ('P-VF', 'Afirmações sobre grafos', 'Lista de afirmações ou V/F sobre propriedades (graus, árvores, Euler, bipartido, completos, alcançabilidade).', 'Para cada "todo" ou "sempre", procure contraexemplo pequeno (K4, triângulo, caminho). Use |E| = |V| − 1 em árvores e soma dos graus = 2|E|. Cuidado com a penalidade por alternativa errada.', 11),
  ('P-MODEL', 'Escolher a modelagem', 'Um problema do mundo real (gasodutos, metrô, arestas paralelas) e pedem custo ou qual modelagem resolve.', 'Traduza o objetivo: menor número de saltos = BFS; menor soma de pesos entre dois pontos = Dijkstra (pesos não negativos); ligar tudo ao menor custo = MST. Descarte DFS para distância e pesos negativos com Dijkstra.', 12)
) as p (code, name, recognize, method, position);
insert into public.fuja_papers (id, subject_slug, exam, year, duration_min, complementary, statement_path, solution_path, position)
select id, 'algoritmos-ed', 'p3', year::smallint, duration_min::smallint, complementary, statement_path, solution_path, position from (values
  ('PCS3110-2025-P3', 2025, 100, false, 'algoritmos-ed/p3/PCS3110-2025-P3_enunciado.pdf', 'algoritmos-ed/p3/PCS3110-2025-P3_resolucao.pdf', 1),
  ('PCS3110-2024-P3', 2024, 100, false, 'algoritmos-ed/p3/PCS3110-2024-P3_enunciado.pdf', 'algoritmos-ed/p3/PCS3110-2024-P3_resolucao.pdf', 2),
  ('PCS3110-2023-P3', 2023, 100, false, 'algoritmos-ed/p3/PCS3110-2023-P3_enunciado.pdf', 'algoritmos-ed/p3/PCS3110-2023-P3_resolucao.pdf', 3)
) as p (id, year, duration_min, complementary, statement_path, solution_path, position);
insert into public.fuja_questions (id, paper_id, number, points, summary, topics, patterns, statement_page, solution_page, voided) values
  ('PCS3110-2025-P3-Q1', 'PCS3110-2025-P3', 1, 1, 'Quatro V ou F: grau em árvore binária, Dijkstra sem pesos, arestas da MST e Huffman sem frequências.', '{representacao,dijkstra,mst,huffman}', '{P-VF}', 1, 1, false),
  ('PCS3110-2025-P3-Q2', 'PCS3110-2025-P3', 2, 1, 'ABB: qual vetor gera a forma desenhada e qual vetor gera a ABB mais alta.', '{abb}', '{P-ABB}', 1, 2, false),
  ('PCS3110-2025-P3-Q3', 'PCS3110-2025-P3', 3, 1, 'Num dígrafo, quais vértices não são alcançáveis a partir de nenhum outro.', '{representacao,bfs}', '{P-VF}', 2, 3, false),
  ('PCS3110-2025-P3-Q4', 'PCS3110-2025-P3', 4, 1, 'Árvore geradora mínima com arestas paralelas: mantendo as menores, as maiores, e o que não muda.', '{mst,modelagem}', '{P-MST}', 2, 4, false),
  ('PCS3110-2025-P3-Q5', 'PCS3110-2025-P3', 5, 1, 'Quais operações num dígrafo com ciclos o deixam com ordenação topológica.', '{ciclo-topologica}', '{P-TOPO}', 3, 5, false),
  ('PCS3110-2025-P3-Q6', 'PCS3110-2025-P3', 6, 1, 'Número máximo de arestas de um grafo simples com 7 vértices sem ciclo.', '{representacao}', '{P-VF}', 4, 6, false),
  ('PCS3110-2025-P3-Q7', 'PCS3110-2025-P3', 7, 1, 'O mesmo grafo com pesos u·v, u + v e (u·v)²: diferenças de caminhos mínimos e de número de arestas.', '{dijkstra}', '{P-DIJK}', 4, 7, false),
  ('PCS3110-2025-P3-Q8', 'PCS3110-2025-P3', 8, 1, 'DFS que detecta ciclo: cores de cada vértice no momento em que o algoritmo devolve True.', '{dfs,ciclo-topologica}', '{P-DFS}', 4, 8, false),
  ('PCS3110-2025-P3-Q9', 'PCS3110-2025-P3', 9, 1, 'Árvore binária cheia com 15 letras: 12º da pré-ordem, 14º da simétrica, penúltimo da pós-ordem.', '{percursos}', '{P-PERC}', 5, 9, false),
  ('PCS3110-2025-P3-Q10', 'PCS3110-2025-P3', 10, 1, 'Huffman com frequências dadas por uma recursão F(i): códigos de três caracteres e decodificação.', '{huffman}', '{P-HUFF}', 6, 10, false),
  ('PCS3110-2024-P3-Q1', 'PCS3110-2024-P3', 1, 1, 'Gasodutos: custo de todas as arestas, da árvore geradora mínima e da árvore BFS a partir de E.', '{mst,bfs,modelagem}', '{P-MODEL}', 1, 1, false),
  ('PCS3110-2024-P3-Q2', 'PCS3110-2024-P3', 2, 1, 'Completar a DFS que detecta ciclo em dígrafo: cores nas lacunas e valores devolvidos.', '{dfs,ciclo-topologica}', '{P-LACUNA}', 2, 2, false),
  ('PCS3110-2024-P3-Q3', 'PCS3110-2024-P3', 3, 1, 'Variante de Dijkstra que empilha as distâncias candidatas não aproveitadas: soma, tamanho da pilha e caminho mínimo.', '{dijkstra,pilha-fila}', '{P-TRACE}', 2, 4, false),
  ('PCS3110-2024-P3-Q4', 'PCS3110-2024-P3', 4, 1, 'Ler um grafo de uma matriz de incidência e julgar ciclos, adjacência, bipartição e graus.', '{representacao}', '{P-VF}', 3, 5, false),
  ('PCS3110-2024-P3-Q5', 'PCS3110-2024-P3', 5, 1, 'BFS a partir de 7 que insere cada vértice terminado numa ABB: ordem simétrica, distância até 2 e vértice mais distante.', '{bfs,abb}', '{P-BFS}', 4, 6, false),
  ('PCS3110-2024-P3-Q6', 'PCS3110-2024-P3', 6, 1, 'Seis afirmações sobre grafos completos, bipartidos, regulares, ciclo de Euler e árvores.', '{representacao}', '{P-VF}', 5, 8, false),
  ('PCS3110-2024-P3-Q7', 'PCS3110-2024-P3', 7, 1, 'ABB com 8 inserções: altura, nível de um elemento, pós-ordem, pré-ordem e folhas.', '{abb,percursos}', '{P-ABB}', 5, 9, false),
  ('PCS3110-2024-P3-Q8', 'PCS3110-2024-P3', 8, 1, 'Kruskal num grafo de 6 vértices: soma das 4 primeiras arestas, primeira rejeitada e peso do que ficou fora.', '{mst}', '{P-MST}', 5, 10, false),
  ('PCS3110-2024-P3-Q9', 'PCS3110-2024-P3', 9, 1, 'Menor número de baldeações no metrô: qual modelagem com grafos resolve.', '{modelagem,bfs,dijkstra}', '{P-MODEL}', 6, 11, false),
  ('PCS3110-2024-P3-Q10', 'PCS3110-2024-P3', 10, 1, 'Huffman com 5 letras em que cada frequência é o dobro da anterior: códigos e decodificação.', '{huffman}', '{P-HUFF}', 7, 13, false),
  ('PCS3110-2023-P3-Q1', 'PCS3110-2023-P3', 1, 1, 'Dijkstra num dígrafo e os predecessores lidos pelo laço que reconstrói o caminho até 6 e até 7.', '{dijkstra,pilha-fila}', '{P-DIJK}', 1, 1, false),
  ('PCS3110-2023-P3-Q2', 'PCS3110-2023-P3', 2, 1, 'DFS no K3,3 em ordem numérica: altura da árvore e ordem em que os vértices ficam pretos.', '{dfs,representacao}', '{P-DFS}', 2, 2, false),
  ('PCS3110-2023-P3-Q3', 'PCS3110-2023-P3', 3, 1, 'Kruskal numa matriz de pesos 5×5 e ciclo de Euler na árvore com arestas duplicadas.', '{mst,representacao}', '{P-MST}', 2, 3, false),
  ('PCS3110-2023-P3-Q4', 'PCS3110-2023-P3', 4, 1, 'Qual sequência não é ordenação topológica de um DAG com 8 vértices.', '{ciclo-topologica}', '{P-TOPO}', 2, 4, false),
  ('PCS3110-2023-P3-Q5', 'PCS3110-2023-P3', 5, 1, 'ABB com 15 inserções: altura, folhas e nós com um filho só.', '{abb}', '{P-ABB}', 3, 5, false),
  ('PCS3110-2023-P3-Q6', 'PCS3110-2023-P3', 6, 1, 'Preencher árvores com as palavras do soneto para que a ordem simétrica e a pós-ordem leiam o texto.', '{percursos}', '{P-PERC}', 3, 6, false),
  ('PCS3110-2023-P3-Q7', 'PCS3110-2023-P3', 7, 1, 'BFS num dígrafo a partir de 0: predecessor de um vértice inalcançável, altura e distância.', '{bfs}', '{P-BFS}', 4, 8, false),
  ('PCS3110-2023-P3-Q8', 'PCS3110-2023-P3', 8, 1, 'Prim a partir de A numa matriz de pesos: ordem de inserção das arestas no conjunto A e custo.', '{mst}', '{P-MST}', 5, 9, false),
  ('PCS3110-2023-P3-Q9', 'PCS3110-2023-P3', 9, 1, 'Huffman de FALA ARARA LOURA com árvore de altura máxima: código de FLOR e tamanho do código de O.', '{huffman}', '{P-HUFF}', 6, 10, false),
  ('PCS3110-2023-P3-Q10', 'PCS3110-2023-P3', 10, 1, 'Rastrear um algoritmo com duas pilhas que devolve a altura de uma árvore binária.', '{pilha-fila,percursos}', '{P-TRACE}', 6, 12, false);
