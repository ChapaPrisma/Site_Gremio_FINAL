-- Catálogo do Fuja, gerado por scripts/fujas/catalogo.mjs. Não edite à mão: rode o script de novo.
-- Pastas: algebra-linear-2/p2, algebra-linear-2/p3, calculo-2/p2, calculo-2/p3, fisica-2/p2, fisica-2/p3, mecanica-1/p2, mecanica-1/p3, algoritmos-ed/p3, lab-poo/p3, sistemas-digitais-1/p3, materiais/p3, calculo-4/p2, calculo-4/p3, estatistica/p2, estatistica/p3, fisica-4/p2, fisica-4/p3, circuitos-2/p3, eletromagnetismo/p3, sistemas-digitais-2/p3, resistencia-materiais-1/p3, mecanica-fluidos-1/p2, mecanica-fluidos-1/p3.

insert into public.fuja_subjects (slug, name, code, semester, position) values
  ('algebra-linear-2', 'Álgebra Linear II', 'MAT3458', 2, 1),
  ('calculo-2', 'Cálculo II', 'MAT2454', 2, 2),
  ('fisica-2', 'Física II', '4323102', 2, 3),
  ('mecanica-1', 'Mecânica I', 'PME3100', 2, 4),
  ('algoritmos-ed', 'Algoritmos e Estruturas de Dados', 'PCS3110', 2, 5),
  ('lab-poo', 'Laboratório de Programação Orientada a Objetos', 'PCS3111', 2, 6),
  ('sistemas-digitais-1', 'Sistemas Digitais I', 'PCS3115', 2, 7),
  ('materiais', 'Fundamentos de Ciência e Engenharia dos Materiais', 'PMT3100', 2, 8),
  ('calculo-4', 'Cálculo IV', 'MAT2456', 4, 9),
  ('estatistica', 'Estatística', 'PRO3200', 4, 10),
  ('fisica-4', 'Física IV', '4323204', 4, 11),
  ('circuitos-2', 'Circuitos Elétricos II', 'PSI3213', 4, 12),
  ('eletromagnetismo', 'Eletromagnetismo', 'PTC3213', 4, 13),
  ('sistemas-digitais-2', 'Sistemas Digitais II', 'PCS3225', 4, 14),
  ('resistencia-materiais-1', 'Resistência dos Materiais I', 'PEF3201', 4, 15),
  ('mecanica-fluidos-1', 'Mecânica dos Fluidos I', 'PME3230', 4, 16)
on conflict (slug) do update set name = excluded.name, code = excluded.code,
  semester = excluded.semester, position = excluded.position;

delete from public.fuja_files where subject_slug = 'algebra-linear-2' and exam = 'p2';
insert into public.fuja_files (subject_slug, exam, path, kind, title, version, note, size_bytes, position)
select 'algebra-linear-2', 'p2', 'algebra-linear-2/p2/' || file, kind, title, version, note, size_bytes, position
from (values
  ('MAT3458-2025-P2_enunciado.pdf', 'exam', '2025', 'statement', null, 145687, 1),
  ('MAT3458-2025-P2_resolucao.pdf', 'exam', '2025', 'solution', null, 262596, 2),
  ('MAT3458-2024-P2_enunciado.pdf', 'exam', '2024', 'statement', null, 159260, 3),
  ('MAT3458-2024-P2_resolucao.pdf', 'exam', '2024', 'solution', null, 305828, 4),
  ('MAT3458-2023-P2_enunciado.pdf', 'exam', '2023', 'statement', null, 155617, 5),
  ('MAT3458-2023-P2_resolucao.pdf', 'exam', '2023', 'solution', null, 262515, 6),
  ('MAT3458-bloco-produto-interno_enunciado.pdf', 'block', 'Produto interno, ortogonalidade e projeção', 'statement', null, 260998, 7),
  ('MAT3458-bloco-produto-interno_resolucao.pdf', 'block', 'Produto interno, ortogonalidade e projeção', 'solution', null, 486694, 8),
  ('MAT3458-bloco-transformacoes-lineares_enunciado.pdf', 'block', 'Transformações lineares', 'statement', null, 171864, 9),
  ('MAT3458-bloco-transformacoes-lineares_resolucao.pdf', 'block', 'Transformações lineares', 'solution', null, 315851, 10)
) as files (file, kind, title, version, note, size_bytes, position);

delete from public.fuja_files where subject_slug = 'algebra-linear-2' and exam = 'p3';
insert into public.fuja_files (subject_slug, exam, path, kind, title, version, note, size_bytes, position)
select 'algebra-linear-2', 'p3', 'algebra-linear-2/p3/' || file, kind, title, version, note, size_bytes, position
from (values
  ('MAT3458-P3-guia.pdf', 'guide', 'Guia da P3', null, null, 92526, 1),
  ('MAT3458-2025-P3_enunciado.pdf', 'exam', '2025', 'statement', null, 151476, 2),
  ('MAT3458-2025-P3_resolucao.pdf', 'exam', '2025', 'solution', null, 291043, 3),
  ('MAT3458-2024-P3_enunciado.pdf', 'exam', '2024', 'statement', null, 151478, 4),
  ('MAT3458-2024-P3_resolucao.pdf', 'exam', '2024', 'solution', null, 303205, 5),
  ('MAT3458-2023-P3_enunciado.pdf', 'exam', '2023', 'statement', null, 146857, 6),
  ('MAT3458-2023-P3_resolucao.pdf', 'exam', '2023', 'solution', null, 302639, 7),
  ('MAT3458-P3-bloco-tl-bases_enunciado.pdf', 'block', 'Matrizes de TL, mudança de base e núcleo', 'statement', null, 152093, 8),
  ('MAT3458-P3-bloco-tl-bases_resolucao.pdf', 'block', 'Matrizes de TL, mudança de base e núcleo', 'solution', null, 310160, 9),
  ('MAT3458-P3-bloco-autovalores_enunciado.pdf', 'block', 'Autovalores, autovetores e diagonalização', 'statement', null, 229835, 10),
  ('MAT3458-P3-bloco-autovalores_resolucao.pdf', 'block', 'Autovalores, autovetores e diagonalização', 'solution', null, 452509, 11),
  ('MAT3458-P3-bloco-potencias-edo_enunciado.pdf', 'block', 'Potências de matriz e sistemas de EDOs', 'statement', null, 70897, 12),
  ('MAT3458-P3-bloco-potencias-edo_resolucao.pdf', 'block', 'Potências de matriz e sistemas de EDOs', 'solution', null, 134102, 13),
  ('MAT3458-P3-avulsas_enunciado.pdf', 'mock', 'Questões avulsas', 'statement', null, 414788, 14),
  ('MAT3458-P3-avulsas_resolucao.pdf', 'mock', 'Questões avulsas', 'solution', null, 813995, 15)
) as files (file, kind, title, version, note, size_bytes, position);

delete from public.fuja_files where subject_slug = 'calculo-2' and exam = 'p2';
insert into public.fuja_files (subject_slug, exam, path, kind, title, version, note, size_bytes, position)
select 'calculo-2', 'p2', 'calculo-2/p2/' || file, kind, title, version, note, size_bytes, position
from (values
  ('MAT2454-2025-P2_enunciado.pdf', 'exam', '2025', 'statement', null, 113058, 1),
  ('MAT2454-2025-P2_resolucao.pdf', 'exam', '2025', 'solution', null, 194532, 2),
  ('MAT2454-2024-P2_enunciado.pdf', 'exam', '2024', 'statement', null, 248117, 3),
  ('MAT2454-2024-P2_resolucao.pdf', 'exam', '2024', 'solution', null, 341678, 4),
  ('MAT2454-2023-P2_enunciado.pdf', 'exam', '2023', 'statement', null, 64507, 5),
  ('MAT2454-2023-P2_resolucao.pdf', 'exam', '2023', 'solution', null, 115836, 6),
  ('MAT2454-2022-P2_enunciado.pdf', 'exam', '2022', 'statement', null, 48410, 7),
  ('MAT2454-2022-P2_resolucao.pdf', 'exam', '2022', 'solution', null, 111122, 8),
  ('MAT2454-2019-P2_enunciado.pdf', 'exam', '2019', 'statement', null, 132657, 9),
  ('MAT2454-2019-P2_resolucao.pdf', 'exam', '2019', 'solution', null, 222171, 10),
  ('MAT2454-bloco-diferenciabilidade_enunciado.pdf', 'block', 'Derivadas parciais e diferenciabilidade', 'statement', null, 126648, 11),
  ('MAT2454-bloco-diferenciabilidade_resolucao.pdf', 'block', 'Derivadas parciais e diferenciabilidade', 'solution', null, 201907, 12),
  ('MAT2454-bloco-cadeia-gradiente_enunciado.pdf', 'block', 'Regra da cadeia, gradiente e plano tangente', 'statement', null, 384352, 13),
  ('MAT2454-bloco-cadeia-gradiente_resolucao.pdf', 'block', 'Regra da cadeia, gradiente e plano tangente', 'solution', null, 645010, 14),
  ('MAT2454-bloco-maximos-minimos_enunciado.pdf', 'block', 'Máximos e mínimos', 'statement', null, 32277, 15),
  ('MAT2454-bloco-maximos-minimos_resolucao.pdf', 'block', 'Máximos e mínimos', 'solution', null, 70250, 16)
) as files (file, kind, title, version, note, size_bytes, position);

delete from public.fuja_files where subject_slug = 'calculo-2' and exam = 'p3';
insert into public.fuja_files (subject_slug, exam, path, kind, title, version, note, size_bytes, position)
select 'calculo-2', 'p3', 'calculo-2/p3/' || file, kind, title, version, note, size_bytes, position
from (values
  ('MAT2454-P3-guia.pdf', 'guide', 'Guia da P3', null, null, 95550, 1),
  ('MAT2454-2025-P3_enunciado.pdf', 'exam', '2025', 'statement', null, 111197, 2),
  ('MAT2454-2025-P3_resolucao.pdf', 'exam', '2025', 'solution', null, 284278, 3),
  ('MAT2454-2024-P3_enunciado.pdf', 'exam', '2024', 'statement', null, 125688, 4),
  ('MAT2454-2024-P3_resolucao.pdf', 'exam', '2024', 'solution', null, 318403, 5),
  ('MAT2454-2023-P3_enunciado.pdf', 'exam', '2023', 'statement', null, 50352, 6),
  ('MAT2454-2023-P3_resolucao.pdf', 'exam', '2023', 'solution', null, 127047, 7),
  ('MAT2454-P3-bloco-geometria_enunciado.pdf', 'block', 'Gradiente, planos e retas tangentes', 'statement', null, 72690, 8),
  ('MAT2454-P3-bloco-geometria_resolucao.pdf', 'block', 'Gradiente, planos e retas tangentes', 'solution', null, 145533, 9),
  ('MAT2454-P3-bloco-extremos-livres_enunciado.pdf', 'block', 'Pontos críticos e Hessiana', 'statement', null, 94648, 10),
  ('MAT2454-P3-bloco-extremos-livres_resolucao.pdf', 'block', 'Pontos críticos e Hessiana', 'solution', null, 197240, 11),
  ('MAT2454-P3-bloco-vinculos_enunciado.pdf', 'block', 'Compactos e multiplicadores de Lagrange', 'statement', null, 121038, 12),
  ('MAT2454-P3-bloco-vinculos_resolucao.pdf', 'block', 'Compactos e multiplicadores de Lagrange', 'solution', null, 389203, 13),
  ('MAT2454-P3-avulsas_enunciado.pdf', 'mock', 'Questões avulsas', 'statement', null, 244440, 14),
  ('MAT2454-P3-avulsas_resolucao.pdf', 'mock', 'Questões avulsas', 'solution', null, 656685, 15)
) as files (file, kind, title, version, note, size_bytes, position);

delete from public.fuja_files where subject_slug = 'fisica-2' and exam = 'p2';
insert into public.fuja_files (subject_slug, exam, path, kind, title, version, note, size_bytes, position)
select 'fisica-2', 'p2', 'fisica-2/p2/' || file, kind, title, version, note, size_bytes, position
from (values
  ('4323102-2025-P2_enunciado.pdf', 'exam', '2025', 'statement', null, 137521, 1),
  ('4323102-2025-P2_resolucao.pdf', 'exam', '2025', 'solution', null, 201096, 2),
  ('4323102-2024-P2_enunciado.pdf', 'exam', '2024', 'statement', null, 147626, 3),
  ('4323102-2024-P2_resolucao.pdf', 'exam', '2024', 'solution', null, 230269, 4),
  ('4323102-2023-P2_enunciado.pdf', 'exam', '2023', 'statement', null, 123289, 5),
  ('4323102-2023-P2_resolucao.pdf', 'exam', '2023', 'solution', null, 218132, 6),
  ('4323102-2022-P2_enunciado.pdf', 'exam', '2022', 'statement', null, 342278, 7),
  ('4323102-2022-P2_resolucao.pdf', 'exam', '2022', 'solution', null, 421470, 8),
  ('4323101-2021-P2_enunciado.pdf', 'exam', '2021', 'statement', null, 432188, 9),
  ('4323101-2021-P2_resolucao.pdf', 'exam', '2021', 'solution', null, 492446, 10),
  ('4323102-bloco-oscilacoes_enunciado.pdf', 'block', 'Oscilações amortecidas e forçadas', 'statement', null, 407300, 11),
  ('4323102-bloco-oscilacoes_resolucao.pdf', 'block', 'Oscilações amortecidas e forçadas', 'solution', null, 613820, 12),
  ('4323102-bloco-ondas_enunciado.pdf', 'block', 'Ondas', 'statement', null, 676871, 13),
  ('4323102-bloco-ondas_resolucao.pdf', 'block', 'Ondas', 'solution', null, 836681, 14)
) as files (file, kind, title, version, note, size_bytes, position);

delete from public.fuja_files where subject_slug = 'fisica-2' and exam = 'p3';
insert into public.fuja_files (subject_slug, exam, path, kind, title, version, note, size_bytes, position)
select 'fisica-2', 'p3', 'fisica-2/p3/' || file, kind, title, version, note, size_bytes, position
from (values
  ('4323102-P3-guia.pdf', 'guide', 'Guia da P3', null, null, 108987, 1),
  ('4323102-2025-P3_enunciado.pdf', 'exam', '2025', 'statement', null, 165328, 2),
  ('4323102-2025-P3_resolucao.pdf', 'exam', '2025', 'solution', null, 255820, 3),
  ('4323102-2024-P3_enunciado.pdf', 'exam', '2024', 'statement', null, 101948, 4),
  ('4323102-2024-P3_resolucao.pdf', 'exam', '2024', 'solution', null, 260559, 5),
  ('4323102-2023-P3_enunciado.pdf', 'exam', '2023', 'statement', null, 194985, 6),
  ('4323102-2023-P3_resolucao.pdf', 'exam', '2023', 'solution', null, 339883, 7),
  ('4323102-P3-bloco-cordas_enunciado.pdf', 'block', 'Ondas em cordas e ondas estacionárias', 'statement', null, 290035, 8),
  ('4323102-P3-bloco-cordas_resolucao.pdf', 'block', 'Ondas em cordas e ondas estacionárias', 'solution', null, 449042, 9),
  ('4323102-P3-bloco-som_enunciado.pdf', 'block', 'Som: tubos, batimentos, pressão e decibéis', 'statement', null, 83065, 10),
  ('4323102-P3-bloco-som_resolucao.pdf', 'block', 'Som: tubos, batimentos, pressão e decibéis', 'solution', null, 245129, 11),
  ('4323102-P3-bloco-doppler_enunciado.pdf', 'block', 'Efeito Doppler e cone de Mach', 'statement', null, 85591, 12),
  ('4323102-P3-bloco-doppler_resolucao.pdf', 'block', 'Efeito Doppler e cone de Mach', 'solution', null, 160373, 13),
  ('4323102-P3-avulsas_enunciado.pdf', 'mock', 'Questões avulsas', 'statement', null, 416032, 14),
  ('4323102-P3-avulsas_resolucao.pdf', 'mock', 'Questões avulsas', 'solution', null, 773888, 15)
) as files (file, kind, title, version, note, size_bytes, position);

delete from public.fuja_files where subject_slug = 'mecanica-1' and exam = 'p2';
insert into public.fuja_files (subject_slug, exam, path, kind, title, version, note, size_bytes, position)
select 'mecanica-1', 'p2', 'mecanica-1/p2/' || file, kind, title, version, note, size_bytes, position
from (values
  ('PME3100-2025-P2_enunciado.pdf', 'exam', '2025', 'statement', null, 340111, 1),
  ('PME3100-2025-P2_resolucao.pdf', 'exam', '2025', 'solution', null, 500636, 2),
  ('PME3100-2024-P2_enunciado.pdf', 'exam', '2024', 'statement', null, 229391, 3),
  ('PME3100-2024-P2_resolucao.pdf', 'exam', '2024', 'solution', null, 296015, 4),
  ('PME3100-2023-P2_enunciado.pdf', 'exam', '2023', 'statement', null, 183456, 5),
  ('PME3100-2023-P2_resolucao.pdf', 'exam', '2023', 'solution', null, 247650, 6),
  ('PME3100-2021-P2_enunciado.pdf', 'exam', '2021', 'statement', null, 252634, 7),
  ('PME3100-2021-P2_resolucao.pdf', 'exam', '2021', 'solution', null, 318426, 8),
  ('PME3100-bloco-cinematica_enunciado.pdf', 'block', 'Cinemática do ponto e do corpo rígido', 'statement', null, 781630, 9),
  ('PME3100-bloco-cinematica_resolucao.pdf', 'block', 'Cinemática do ponto e do corpo rígido', 'solution', null, 967256, 10),
  ('PME3100-bloco-dinamica_enunciado.pdf', 'block', 'Dinâmica do corpo rígido', 'statement', null, 107512, 11),
  ('PME3100-bloco-dinamica_resolucao.pdf', 'block', 'Dinâmica do corpo rígido', 'solution', null, 155130, 12),
  ('PME3100-bloco-estatica_enunciado.pdf', 'block', 'Estática', 'statement', null, 87419, 13),
  ('PME3100-bloco-estatica_resolucao.pdf', 'block', 'Estática', 'solution', null, 204135, 14)
) as files (file, kind, title, version, note, size_bytes, position);

delete from public.fuja_files where subject_slug = 'mecanica-1' and exam = 'p3';
insert into public.fuja_files (subject_slug, exam, path, kind, title, version, note, size_bytes, position)
select 'mecanica-1', 'p3', 'mecanica-1/p3/' || file, kind, title, version, note, size_bytes, position
from (values
  ('PME3100-P3-guia.pdf', 'guide', 'Guia da P3', null, null, 106566, 1),
  ('PME3100-2025-P3_enunciado.pdf', 'exam', '2025', 'statement', null, 150805, 2),
  ('PME3100-2025-P3_resolucao.pdf', 'exam', '2025', 'solution', null, 333225, 3),
  ('PME3100-2024-P3-REOF_enunciado.pdf', 'exam', '2024 (reoferecimento)', 'statement', null, 132824, 4),
  ('PME3100-2024-P3-REOF_resolucao.pdf', 'exam', '2024 (reoferecimento)', 'solution', null, 283442, 5),
  ('PME3100-2024-P3_enunciado.pdf', 'exam', '2024', 'statement', null, 181279, 6),
  ('PME3100-2024-P3_resolucao.pdf', 'exam', '2024', 'solution', null, 352732, 7),
  ('PME3100-2023-P3_enunciado.pdf', 'exam', '2023', 'statement', null, 149896, 8),
  ('PME3100-2023-P3_resolucao.pdf', 'exam', '2023', 'solution', null, 286923, 9),
  ('PME3100-2022-P3-REOF_enunciado.pdf', 'exam', '2022 (reoferecimento)', 'statement', null, 140401, 10),
  ('PME3100-2022-P3-REOF_resolucao.pdf', 'exam', '2022 (reoferecimento)', 'solution', null, 310092, 11),
  ('PME3100-P3-bloco-energia_enunciado.pdf', 'block', 'Energia (TEC) e conservação', 'statement', null, 289900, 12),
  ('PME3100-P3-bloco-energia_resolucao.pdf', 'block', 'Energia (TEC) e conservação', 'solution', null, 622618, 13),
  ('PME3100-P3-bloco-tqma-plano_enunciado.pdf', 'block', 'TR e TQMA no plano', 'statement', null, 221255, 14),
  ('PME3100-P3-bloco-tqma-plano_resolucao.pdf', 'block', 'TR e TQMA no plano', 'solution', null, 558557, 15),
  ('PME3100-P3-bloco-eixo-3d_enunciado.pdf', 'block', 'Inércia e TQMA em 3D', 'statement', null, 196320, 16),
  ('PME3100-P3-bloco-eixo-3d_resolucao.pdf', 'block', 'Inércia e TQMA em 3D', 'solution', null, 301578, 17),
  ('PME3100-P3-avulsas_enunciado.pdf', 'mock', 'Questões avulsas', 'statement', null, 637637, 18),
  ('PME3100-P3-avulsas_resolucao.pdf', 'mock', 'Questões avulsas', 'solution', null, 1395389, 19)
) as files (file, kind, title, version, note, size_bytes, position);

delete from public.fuja_files where subject_slug = 'algoritmos-ed' and exam = 'p3';
insert into public.fuja_files (subject_slug, exam, path, kind, title, version, note, size_bytes, position)
select 'algoritmos-ed', 'p3', 'algoritmos-ed/p3/' || file, kind, title, version, note, size_bytes, position
from (values
  ('PCS3110-P3-guia.pdf', 'guide', 'Guia da P3', null, null, 88969, 1),
  ('PCS3110-2025-P3_enunciado.pdf', 'exam', '2025', 'statement', null, 215064, 2),
  ('PCS3110-2025-P3_resolucao.pdf', 'exam', '2025', 'solution', null, 305800, 3),
  ('PCS3110-2024-P3_enunciado.pdf', 'exam', '2024', 'statement', null, 286173, 4),
  ('PCS3110-2024-P3_resolucao.pdf', 'exam', '2024', 'solution', null, 426286, 5),
  ('PCS3110-2023-P3_enunciado.pdf', 'exam', '2023', 'statement', null, 482603, 6),
  ('PCS3110-2023-P3_resolucao.pdf', 'exam', '2023', 'solution', null, 626703, 7),
  ('PCS3110-P3-bloco-buscas_enunciado.pdf', 'block', 'Buscas em grafos, ciclos e ordenação topológica', 'statement', null, 244605, 8),
  ('PCS3110-P3-bloco-buscas_resolucao.pdf', 'block', 'Buscas em grafos, ciclos e ordenação topológica', 'solution', null, 318159, 9),
  ('PCS3110-P3-bloco-caminhos-mst_enunciado.pdf', 'block', 'Árvore geradora mínima, Dijkstra e propriedades de grafos', 'statement', null, 396968, 10),
  ('PCS3110-P3-bloco-caminhos-mst_resolucao.pdf', 'block', 'Árvore geradora mínima, Dijkstra e propriedades de grafos', 'solution', null, 461412, 11),
  ('PCS3110-P3-bloco-arvores-huffman_enunciado.pdf', 'block', 'Árvores binárias, percursos e Huffman', 'statement', null, 347205, 12),
  ('PCS3110-P3-bloco-arvores-huffman_resolucao.pdf', 'block', 'Árvores binárias, percursos e Huffman', 'solution', null, 584468, 13),
  ('PCS3110-P3-avulsas_enunciado.pdf', 'mock', 'Questões avulsas', 'statement', null, 910848, 14),
  ('PCS3110-P3-avulsas_resolucao.pdf', 'mock', 'Questões avulsas', 'solution', null, 1277078, 15)
) as files (file, kind, title, version, note, size_bytes, position);

delete from public.fuja_files where subject_slug = 'lab-poo' and exam = 'p3';
insert into public.fuja_files (subject_slug, exam, path, kind, title, version, note, size_bytes, position)
select 'lab-poo', 'p3', 'lab-poo/p3/' || file, kind, title, version, note, size_bytes, position
from (values
  ('PCS3111-P3-guia.pdf', 'guide', 'Guia da P3', null, null, 92113, 1),
  ('PCS3111-2018-P3_enunciado.pdf', 'exam', '2018 (complementar)', 'statement', 'Material complementar: capa diz Prova 1, de 29/08/2018; o conteúdo é o do fim do curso.', 404784, 2),
  ('PCS3111-2018-P3_resolucao.pdf', 'exam', '2018 (complementar)', 'solution', 'Material complementar: capa diz Prova 1, de 29/08/2018; o conteúdo é o do fim do curso.', 491297, 3),
  ('PCS3111-2016-P3_enunciado.pdf', 'exam', '2016', 'statement', null, 267327, 4),
  ('PCS3111-2016-P3_resolucao.pdf', 'exam', '2016', 'solution', null, 369630, 5),
  ('PCS3111-P3-bloco-excecoes-arquivos_enunciado.pdf', 'block', 'Exceções e arquivos', 'statement', null, 426370, 6),
  ('PCS3111-P3-bloco-excecoes-arquivos_resolucao.pdf', 'block', 'Exceções e arquivos', 'solution', null, 508080, 7),
  ('PCS3111-P3-bloco-stl_enunciado.pdf', 'block', 'STL: list, vector e iteradores', 'statement', null, 170275, 8),
  ('PCS3111-P3-bloco-stl_resolucao.pdf', 'block', 'STL: list, vector e iteradores', 'solution', null, 220109, 9),
  ('PCS3111-P3-bloco-oo_enunciado.pdf', 'block', 'Orientação a objetos e fundamentos', 'statement', null, 116074, 10),
  ('PCS3111-P3-bloco-oo_resolucao.pdf', 'block', 'Orientação a objetos e fundamentos', 'solution', null, 181084, 11),
  ('PCS3111-P3-avulsas_enunciado.pdf', 'mock', 'Questões avulsas', 'statement', null, 642571, 12),
  ('PCS3111-P3-avulsas_resolucao.pdf', 'mock', 'Questões avulsas', 'solution', null, 824125, 13)
) as files (file, kind, title, version, note, size_bytes, position);

delete from public.fuja_files where subject_slug = 'sistemas-digitais-1' and exam = 'p3';
insert into public.fuja_files (subject_slug, exam, path, kind, title, version, note, size_bytes, position)
select 'sistemas-digitais-1', 'p3', 'sistemas-digitais-1/p3/' || file, kind, title, version, note, size_bytes, position
from (values
  ('PCS3115-P3-guia.pdf', 'guide', 'Guia da P3', null, null, 99409, 1),
  ('PCS3115-2026-P3_enunciado.pdf', 'exam', '2026', 'statement', null, 570278, 2),
  ('PCS3115-2026-P3_resolucao.pdf', 'exam', '2026', 'solution', null, 650722, 3),
  ('PCS3115-2025-P3_enunciado.pdf', 'exam', '2025', 'statement', null, 600002, 4),
  ('PCS3115-2025-P3_resolucao.pdf', 'exam', '2025', 'solution', null, 657688, 5),
  ('PCS3115-2024-P3_enunciado.pdf', 'exam', '2024', 'statement', 'Q3 de gabarito anexo, provavelmente desta prova.', 1011959, 6),
  ('PCS3115-2024-P3_resolucao.pdf', 'exam', '2024', 'solution', 'Q3 de gabarito anexo, provavelmente desta prova.', 1073646, 7),
  ('PCS3115-2022-P3_enunciado.pdf', 'exam', '2022', 'statement', null, 87086, 8),
  ('PCS3115-2022-P3_resolucao.pdf', 'exam', '2022', 'solution', null, 200067, 9),
  ('PCS3115-P3-bloco-mef_enunciado.pdf', 'block', 'Máquinas de estados e VHDL de MEF', 'statement', null, 188518, 10),
  ('PCS3115-P3-bloco-mef_resolucao.pdf', 'block', 'Máquinas de estados e VHDL de MEF', 'solution', null, 324034, 11),
  ('PCS3115-P3-bloco-blocos_enunciado.pdf', 'block', 'Registradores, contadores e temporização', 'statement', null, 1317774, 12),
  ('PCS3115-P3-bloco-blocos_resolucao.pdf', 'block', 'Registradores, contadores e temporização', 'solution', null, 1379602, 13),
  ('PCS3115-P3-bloco-rtl_enunciado.pdf', 'block', 'Projeto RTL: ASM, unidade de controle e fluxo de dados', 'statement', null, 726120, 14),
  ('PCS3115-P3-bloco-rtl_resolucao.pdf', 'block', 'Projeto RTL: ASM, unidade de controle e fluxo de dados', 'solution', null, 832564, 15),
  ('PCS3115-P3-avulsas_enunciado.pdf', 'mock', 'Questões avulsas', 'statement', null, 2160021, 16),
  ('PCS3115-P3-avulsas_resolucao.pdf', 'mock', 'Questões avulsas', 'solution', null, 2436863, 17)
) as files (file, kind, title, version, note, size_bytes, position);

delete from public.fuja_files where subject_slug = 'materiais' and exam = 'p3';
insert into public.fuja_files (subject_slug, exam, path, kind, title, version, note, size_bytes, position)
select 'materiais', 'p3', 'materiais/p3/' || file, kind, title, version, note, size_bytes, position
from (values
  ('PMT3100-P3-guia.pdf', 'guide', 'Guia da P3', null, null, 99396, 1),
  ('PMT3100-antigas-P3_enunciado.pdf', 'exam', 'Questões antigas', 'statement', '11 questões antigas, sem data.', 765137, 2),
  ('PMT3100-antigas-P3_resolucao.pdf', 'exam', 'Questões antigas', 'solution', '11 questões antigas, sem data.', 842269, 3),
  ('PMT3100-P3-bloco-mecanicas_enunciado.pdf', 'block', 'Propriedades mecânicas II', 'statement', null, 107604, 4),
  ('PMT3100-P3-bloco-mecanicas_resolucao.pdf', 'block', 'Propriedades mecânicas II', 'solution', null, 136190, 5),
  ('PMT3100-P3-bloco-termicas-opticas_enunciado.pdf', 'block', 'Propriedades térmicas e ópticas', 'statement', null, 43939, 6),
  ('PMT3100-P3-bloco-termicas-opticas_resolucao.pdf', 'block', 'Propriedades térmicas e ópticas', 'solution', null, 67627, 7),
  ('PMT3100-P3-bloco-degradacao_enunciado.pdf', 'block', 'Degradação: corrosão e desgaste', 'statement', null, 48936, 8),
  ('PMT3100-P3-bloco-degradacao_resolucao.pdf', 'block', 'Degradação: corrosão e desgaste', 'solution', null, 75816, 9),
  ('PMT3100-P3-bloco-selecao_enunciado.pdf', 'block', 'Seleção de materiais', 'statement', null, 650215, 10),
  ('PMT3100-P3-bloco-selecao_resolucao.pdf', 'block', 'Seleção de materiais', 'solution', null, 675539, 11),
  ('PMT3100-P3-avulsas_enunciado.pdf', 'mock', 'Questões avulsas', 'statement', null, 772529, 12),
  ('PMT3100-P3-avulsas_resolucao.pdf', 'mock', 'Questões avulsas', 'solution', null, 843690, 13)
) as files (file, kind, title, version, note, size_bytes, position);

delete from public.fuja_files where subject_slug = 'calculo-4' and exam = 'p2';
insert into public.fuja_files (subject_slug, exam, path, kind, title, version, note, size_bytes, position)
select 'calculo-4', 'p2', 'calculo-4/p2/' || file, kind, title, version, note, size_bytes, position
from (values
  ('MAT2456-2025-P2_enunciado.pdf', 'exam', '2025', 'statement', null, 224555, 1),
  ('MAT2456-2025-P2_resolucao.pdf', 'exam', '2025', 'solution', null, 382563, 2),
  ('MAT2456-2024-P2_enunciado.pdf', 'exam', '2024', 'statement', null, 172466, 3),
  ('MAT2456-2024-P2_resolucao.pdf', 'exam', '2024', 'solution', null, 313843, 4),
  ('MAT2456-2023-P2_enunciado.pdf', 'exam', '2023', 'statement', null, 183076, 5),
  ('MAT2456-2023-P2_resolucao.pdf', 'exam', '2023', 'solution', null, 323194, 6),
  ('MAT2456-2022-P2_enunciado.pdf', 'exam', '2022', 'statement', null, 173974, 7),
  ('MAT2456-2022-P2_resolucao.pdf', 'exam', '2022', 'solution', null, 317823, 8)
) as files (file, kind, title, version, note, size_bytes, position);

delete from public.fuja_files where subject_slug = 'calculo-4' and exam = 'p3';
insert into public.fuja_files (subject_slug, exam, path, kind, title, version, note, size_bytes, position)
select 'calculo-4', 'p3', 'calculo-4/p3/' || file, kind, title, version, note, size_bytes, position
from (values
  ('MAT2456-P3-guia.pdf', 'guide', 'Guia da P3', null, null, 95510, 1),
  ('MAT2456-2025-P3_enunciado.pdf', 'exam', '2025', 'statement', 'Prova parcial: 9 dos 12 testes.', 106684, 2),
  ('MAT2456-2025-P3_resolucao.pdf', 'exam', '2025', 'solution', 'Prova parcial: 9 dos 12 testes.', 321839, 3),
  ('MAT2456-2024-P3_enunciado.pdf', 'exam', '2024', 'statement', null, 137206, 4),
  ('MAT2456-2024-P3_resolucao.pdf', 'exam', '2024', 'solution', null, 392657, 5),
  ('MAT2456-2023-P3_enunciado.pdf', 'exam', '2023', 'statement', null, 143669, 6),
  ('MAT2456-2023-P3_resolucao.pdf', 'exam', '2023', 'solution', null, 288891, 7),
  ('MAT2456-P3-bloco-primeira-ordem_enunciado.pdf', 'block', 'EDOs de 1ª ordem: linear, separável, homogênea e Bernoulli', 'statement', null, 141982, 8),
  ('MAT2456-P3-bloco-primeira-ordem_resolucao.pdf', 'block', 'EDOs de 1ª ordem: linear, separável, homogênea e Bernoulli', 'solution', null, 512972, 9),
  ('MAT2456-P3-bloco-exatas_enunciado.pdf', 'block', 'Equações exatas e fator integrante', 'statement', null, 75828, 10),
  ('MAT2456-P3-bloco-exatas_resolucao.pdf', 'block', 'Equações exatas e fator integrante', 'solution', null, 147691, 11),
  ('MAT2456-P3-bloco-lineares-n_enunciado.pdf', 'block', 'EDOs lineares de ordem n', 'statement', null, 170943, 12),
  ('MAT2456-P3-bloco-lineares-n_resolucao.pdf', 'block', 'EDOs lineares de ordem n', 'solution', null, 340708, 13),
  ('MAT2456-P3-avulsas_enunciado.pdf', 'mock', 'Questões avulsas', 'statement', null, 348358, 14),
  ('MAT2456-P3-avulsas_resolucao.pdf', 'mock', 'Questões avulsas', 'solution', null, 919687, 15)
) as files (file, kind, title, version, note, size_bytes, position);

delete from public.fuja_files where subject_slug = 'estatistica' and exam = 'p2';
insert into public.fuja_files (subject_slug, exam, path, kind, title, version, note, size_bytes, position)
select 'estatistica', 'p2', 'estatistica/p2/' || file, kind, title, version, note, size_bytes, position
from (values
  ('PRO3200-2024-P2_enunciado.pdf', 'exam', '2024', 'statement', null, 151154, 1),
  ('PRO3200-2024-P2_resolucao.pdf', 'exam', '2024', 'solution', null, 250495, 2),
  ('PRO3200-2023-P2_enunciado.pdf', 'exam', '2023', 'statement', null, 181730, 3),
  ('PRO3200-2023-P2_resolucao.pdf', 'exam', '2023', 'solution', null, 273682, 4),
  ('PRO3200-2019-P2-REOF_enunciado.pdf', 'exam', '2019 (reoferecimento)', 'statement', null, 215211, 5),
  ('PRO3200-2019-P2-REOF_resolucao.pdf', 'exam', '2019 (reoferecimento)', 'solution', null, 334536, 6),
  ('PRO3200-2019-P2_enunciado.pdf', 'exam', '2019', 'statement', null, 128580, 7),
  ('PRO3200-2019-P2_resolucao.pdf', 'exam', '2019', 'solution', null, 353473, 8)
) as files (file, kind, title, version, note, size_bytes, position);

delete from public.fuja_files where subject_slug = 'estatistica' and exam = 'p3';
insert into public.fuja_files (subject_slug, exam, path, kind, title, version, note, size_bytes, position)
select 'estatistica', 'p3', 'estatistica/p3/' || file, kind, title, version, note, size_bytes, position
from (values
  ('PRO3200-P3-guia.pdf', 'guide', 'Guia da P3', null, null, 105687, 1),
  ('PRO3200-2025-P3_enunciado.pdf', 'exam', '2025', 'statement', null, 221935, 2),
  ('PRO3200-2025-P3_resolucao.pdf', 'exam', '2025', 'solution', null, 322829, 3),
  ('PRO3200-2024-P3_enunciado.pdf', 'exam', '2024', 'statement', 'Reconstrução digitada por aluno, sem gabarito.', 161424, 4),
  ('PRO3200-2024-P3_resolucao.pdf', 'exam', '2024', 'solution', 'Reconstrução digitada por aluno, sem gabarito.', 351712, 5),
  ('PRO3200-2023-P3_enunciado.pdf', 'exam', '2023', 'statement', 'Reconstrução digitada por aluno, sem gabarito.', 143225, 6),
  ('PRO3200-2023-P3_resolucao.pdf', 'exam', '2023', 'solution', 'Reconstrução digitada por aluno, sem gabarito.', 352782, 7),
  ('PRO3200-P3-bloco-anova_enunciado.pdf', 'block', 'ANOVA (um e dois fatores)', 'statement', null, 149407, 8),
  ('PRO3200-P3-bloco-anova_resolucao.pdf', 'block', 'ANOVA (um e dois fatores)', 'solution', null, 274154, 9),
  ('PRO3200-P3-bloco-regressao-simples_enunciado.pdf', 'block', 'Regressão linear simples', 'statement', null, 255490, 10),
  ('PRO3200-P3-bloco-regressao-simples_resolucao.pdf', 'block', 'Regressão linear simples', 'solution', null, 470526, 11),
  ('PRO3200-P3-bloco-regressao-multipla_enunciado.pdf', 'block', 'Regressão múltipla e seleção de modelos', 'statement', null, 125611, 12),
  ('PRO3200-P3-bloco-regressao-multipla_resolucao.pdf', 'block', 'Regressão múltipla e seleção de modelos', 'solution', null, 219505, 13),
  ('PRO3200-P3-avulsas_enunciado.pdf', 'mock', 'Questões avulsas', 'statement', null, 471191, 14),
  ('PRO3200-P3-avulsas_resolucao.pdf', 'mock', 'Questões avulsas', 'solution', null, 882640, 15)
) as files (file, kind, title, version, note, size_bytes, position);

delete from public.fuja_files where subject_slug = 'fisica-4' and exam = 'p2';
insert into public.fuja_files (subject_slug, exam, path, kind, title, version, note, size_bytes, position)
select 'fisica-4', 'p2', 'fisica-4/p2/' || file, kind, title, version, note, size_bytes, position
from (values
  ('4323204-2025-P2_enunciado.pdf', 'exam', '2025', 'statement', null, 75482, 1),
  ('4323204-2025-P2_resolucao.pdf', 'exam', '2025', 'solution', null, 133209, 2),
  ('4323204-2024-P2_enunciado.pdf', 'exam', '2024', 'statement', null, 86146, 3),
  ('4323204-2024-P2_resolucao.pdf', 'exam', '2024', 'solution', null, 133191, 4),
  ('4323204-2023-P2_enunciado.pdf', 'exam', '2023', 'statement', null, 87744, 5),
  ('4323204-2023-P2_resolucao.pdf', 'exam', '2023', 'solution', null, 149551, 6),
  ('4323204-2022-P2_enunciado.pdf', 'exam', '2022', 'statement', null, 86282, 7),
  ('4323204-2022-P2_resolucao.pdf', 'exam', '2022', 'solution', null, 145844, 8),
  ('4323204-2021-P2_enunciado.pdf', 'exam', '2021', 'statement', null, 419835, 9),
  ('4323204-2021-P2_resolucao.pdf', 'exam', '2021', 'solution', null, 493941, 10)
) as files (file, kind, title, version, note, size_bytes, position);

delete from public.fuja_files where subject_slug = 'fisica-4' and exam = 'p3';
insert into public.fuja_files (subject_slug, exam, path, kind, title, version, note, size_bytes, position)
select 'fisica-4', 'p3', 'fisica-4/p3/' || file, kind, title, version, note, size_bytes, position
from (values
  ('4323204-P3-guia.pdf', 'guide', 'Guia da P3', null, null, 109153, 1),
  ('4323204-2025-P3_enunciado.pdf', 'exam', '2025', 'statement', null, 72227, 2),
  ('4323204-2025-P3_resolucao.pdf', 'exam', '2025', 'solution', null, 201407, 3),
  ('4323204-2024-P3_enunciado.pdf', 'exam', '2024', 'statement', null, 67446, 4),
  ('4323204-2024-P3_resolucao.pdf', 'exam', '2024', 'solution', null, 181707, 5),
  ('4323204-2023-P3_enunciado.pdf', 'exam', '2023', 'statement', null, 62826, 6),
  ('4323204-2023-P3_resolucao.pdf', 'exam', '2023', 'solution', null, 173745, 7),
  ('4323204-P3-bloco-funcao-de-onda_enunciado.pdf', 'block', 'Função de onda: normalização, energia, valores esperados e incerteza', 'statement', null, 47619, 8),
  ('4323204-P3-bloco-funcao-de-onda_resolucao.pdf', 'block', 'Função de onda: normalização, energia, valores esperados e incerteza', 'solution', null, 99172, 9),
  ('4323204-P3-bloco-potenciais-1d_enunciado.pdf', 'block', 'Potenciais em 1D: poços, degraus, barreiras e contorno', 'statement', null, 94764, 10),
  ('4323204-P3-bloco-potenciais-1d_resolucao.pdf', 'block', 'Potenciais em 1D: poços, degraus, barreiras e contorno', 'solution', null, 225309, 11),
  ('4323204-P3-bloco-atomos_enunciado.pdf', 'block', 'Átomo de hidrogênio, números quânticos e estrutura atômica', 'statement', null, 58980, 12),
  ('4323204-P3-bloco-atomos_resolucao.pdf', 'block', 'Átomo de hidrogênio, números quânticos e estrutura atômica', 'solution', null, 228878, 13),
  ('4323204-P3-avulsas_enunciado.pdf', 'mock', 'Questões avulsas', 'statement', null, 142334, 14),
  ('4323204-P3-avulsas_resolucao.pdf', 'mock', 'Questões avulsas', 'solution', null, 466793, 15)
) as files (file, kind, title, version, note, size_bytes, position);

delete from public.fuja_files where subject_slug = 'circuitos-2' and exam = 'p3';
insert into public.fuja_files (subject_slug, exam, path, kind, title, version, note, size_bytes, position)
select 'circuitos-2', 'p3', 'circuitos-2/p3/' || file, kind, title, version, note, size_bytes, position
from (values
  ('PSI3213-P3-guia.pdf', 'guide', 'Guia da P3', null, null, 105405, 1),
  ('PSI3213-2025-P3_enunciado.pdf', 'exam', '2025', 'statement', 'Prova parcial: só as 2 discursivas.', 381436, 2),
  ('PSI3213-2025-P3_resolucao.pdf', 'exam', '2025', 'solution', 'Prova parcial: só as 2 discursivas.', 446402, 3),
  ('PSI3213-2024-P3_enunciado.pdf', 'exam', '2024', 'statement', null, 597826, 4),
  ('PSI3213-2024-P3_resolucao.pdf', 'exam', '2024', 'solution', null, 859282, 5),
  ('PSI3213-2023-P3_enunciado.pdf', 'exam', '2023', 'statement', null, 1147709, 6),
  ('PSI3213-2023-P3_resolucao.pdf', 'exam', '2023', 'solution', null, 1333662, 7),
  ('PSI3213-P3-bloco-potencia_enunciado.pdf', 'block', 'Potência em RPS: complexa, fator de potência e máxima transferência', 'statement', null, 733183, 8),
  ('PSI3213-P3-bloco-potencia_resolucao.pdf', 'block', 'Potência em RPS: complexa, fator de potência e máxima transferência', 'solution', null, 872843, 9),
  ('PSI3213-P3-bloco-acoplados_enunciado.pdf', 'block', 'Indutância mútua e transformadores (ideal e perfeito)', 'statement', null, 699220, 10),
  ('PSI3213-P3-bloco-acoplados_resolucao.pdf', 'block', 'Indutância mútua e transformadores (ideal e perfeito)', 'solution', null, 812545, 11),
  ('PSI3213-P3-bloco-quadripolos_enunciado.pdf', 'block', 'Quadripolos: Z, Y, híbridos e transmissão', 'statement', null, 303174, 12),
  ('PSI3213-P3-bloco-quadripolos_resolucao.pdf', 'block', 'Quadripolos: Z, Y, híbridos e transmissão', 'solution', null, 360018, 13),
  ('PSI3213-P3-bloco-frequencia_enunciado.pdf', 'block', 'Funções de rede em s e diagramas de Bode', 'statement', null, 427566, 14),
  ('PSI3213-P3-bloco-frequencia_resolucao.pdf', 'block', 'Funções de rede em s e diagramas de Bode', 'solution', null, 639219, 15),
  ('PSI3213-P3-avulsas_enunciado.pdf', 'mock', 'Questões avulsas', 'statement', null, 2071021, 16),
  ('PSI3213-P3-avulsas_resolucao.pdf', 'mock', 'Questões avulsas', 'solution', null, 2553704, 17)
) as files (file, kind, title, version, note, size_bytes, position);

delete from public.fuja_files where subject_slug = 'eletromagnetismo' and exam = 'p3';
insert into public.fuja_files (subject_slug, exam, path, kind, title, version, note, size_bytes, position)
select 'eletromagnetismo', 'p3', 'eletromagnetismo/p3/' || file, kind, title, version, note, size_bytes, position
from (values
  ('PTC3213-P3-guia.pdf', 'guide', 'Guia da P3', null, null, 112707, 1),
  ('PTC3213-2025-P3_enunciado.pdf', 'exam', '2025', 'statement', null, 562386, 2),
  ('PTC3213-2025-P3_resolucao.pdf', 'exam', '2025', 'solution', null, 730624, 3),
  ('PTC3213-2024-P3_enunciado.pdf', 'exam', '2024', 'statement', null, 381463, 4),
  ('PTC3213-2024-P3_resolucao.pdf', 'exam', '2024', 'solution', null, 496299, 5),
  ('PTC3213-2023-P3_enunciado.pdf', 'exam', '2023', 'statement', null, 530422, 6),
  ('PTC3213-2023-P3_resolucao.pdf', 'exam', '2023', 'solution', null, 699342, 7),
  ('PTC3213-P3-bloco-campos-forcas_enunciado.pdf', 'block', 'Campos, Poynting e forças entre circuitos', 'statement', null, 449314, 8),
  ('PTC3213-P3-bloco-campos-forcas_resolucao.pdf', 'block', 'Campos, Poynting e forças entre circuitos', 'solution', null, 539921, 9),
  ('PTC3213-P3-bloco-circuitos-magneticos_enunciado.pdf', 'block', 'Circuitos magnéticos e indutâncias', 'statement', null, 350988, 10),
  ('PTC3213-P3-bloco-circuitos-magneticos_resolucao.pdf', 'block', 'Circuitos magnéticos e indutâncias', 'solution', null, 468766, 11),
  ('PTC3213-P3-bloco-imas-histerese_enunciado.pdf', 'block', 'Ímãs permanentes e histerese', 'statement', null, 669998, 12),
  ('PTC3213-P3-bloco-imas-histerese_resolucao.pdf', 'block', 'Ímãs permanentes e histerese', 'solution', null, 917036, 13),
  ('PTC3213-P3-avulsas_enunciado.pdf', 'mock', 'Questões avulsas', 'statement', null, 1405786, 14),
  ('PTC3213-P3-avulsas_resolucao.pdf', 'mock', 'Questões avulsas', 'solution', null, 1838842, 15)
) as files (file, kind, title, version, note, size_bytes, position);

delete from public.fuja_files where subject_slug = 'sistemas-digitais-2' and exam = 'p3';
insert into public.fuja_files (subject_slug, exam, path, kind, title, version, note, size_bytes, position)
select 'sistemas-digitais-2', 'p3', 'sistemas-digitais-2/p3/' || file, kind, title, version, note, size_bytes, position
from (values
  ('PCS3225-P3-guia.pdf', 'guide', 'Guia da P3', null, null, 99734, 1),
  ('PCS3225-2025-P3_enunciado.pdf', 'exam', '2025', 'statement', null, 2283148, 2),
  ('PCS3225-2025-P3_resolucao.pdf', 'exam', '2025', 'solution', null, 2348715, 3),
  ('PCS3225-2024-P3_enunciado.pdf', 'exam', '2024', 'statement', null, 1763050, 4),
  ('PCS3225-2024-P3_resolucao.pdf', 'exam', '2024', 'solution', null, 1830060, 5),
  ('PCS3225-2023-P3_enunciado.pdf', 'exam', '2023', 'statement', null, 1421134, 6),
  ('PCS3225-2023-P3_resolucao.pdf', 'exam', '2023', 'solution', null, 1483222, 7),
  ('PCS3225-P3-bloco-programas_enunciado.pdf', 'block', 'Programas LEGv8: simulação, sub-rotinas, codificação e memória', 'statement', null, 712057, 8),
  ('PCS3225-P3-bloco-programas_resolucao.pdf', 'block', 'Programas LEGv8: simulação, sub-rotinas, codificação e memória', 'solution', null, 777391, 9),
  ('PCS3225-P3-bloco-processador_enunciado.pdf', 'block', 'Processador PoliLEGv8: fluxo de dados, controle e novas instruções', 'statement', null, 3616256, 10),
  ('PCS3225-P3-bloco-processador_resolucao.pdf', 'block', 'Processador PoliLEGv8: fluxo de dados, controle e novas instruções', 'solution', null, 3685233, 11),
  ('PCS3225-P3-bloco-verificacao_enunciado.pdf', 'block', 'Componentes, verificação, falhas e desempenho', 'statement', null, 465065, 12),
  ('PCS3225-P3-bloco-verificacao_resolucao.pdf', 'block', 'Componentes, verificação, falhas e desempenho', 'solution', null, 528948, 13),
  ('PCS3225-P3-avulsas_enunciado.pdf', 'mock', 'Questões avulsas', 'statement', null, 4261037, 14),
  ('PCS3225-P3-avulsas_resolucao.pdf', 'mock', 'Questões avulsas', 'solution', null, 4437938, 15)
) as files (file, kind, title, version, note, size_bytes, position);

delete from public.fuja_files where subject_slug = 'resistencia-materiais-1' and exam = 'p3';
insert into public.fuja_files (subject_slug, exam, path, kind, title, version, note, size_bytes, position)
select 'resistencia-materiais-1', 'p3', 'resistencia-materiais-1/p3/' || file, kind, title, version, note, size_bytes, position
from (values
  ('PEF3201-P3-guia.pdf', 'guide', 'Guia da P3', null, null, 92146, 1),
  ('PEF3201-2026-P3_enunciado.pdf', 'exam', '2026/1', 'statement', 'Prova parcial: só a Q2.', 54633, 2),
  ('PEF3201-2026-P3_resolucao.pdf', 'exam', '2026/1', 'solution', 'Prova parcial: só a Q2.', 136101, 3),
  ('PEF3201-2025-P3_enunciado.pdf', 'exam', '2025/2', 'statement', 'Prova parcial: Q1 e Q3.', 121523, 4),
  ('PEF3201-2025-P3_resolucao.pdf', 'exam', '2025/2', 'solution', 'Prova parcial: Q1 e Q3.', 211712, 5),
  ('PEF3201-2024-P3-2SEM_enunciado.pdf', 'exam', '2024/2', 'statement', 'Prova parcial: só a Q3.', 40061, 6),
  ('PEF3201-2024-P3-2SEM_resolucao.pdf', 'exam', '2024/2', 'solution', 'Prova parcial: só a Q3.', 156554, 7),
  ('PEF3201-2024-P3_enunciado.pdf', 'exam', '2024/1', 'statement', 'Q2 reconstruída de esboço de aluno.', 149647, 8),
  ('PEF3201-2024-P3_resolucao.pdf', 'exam', '2024/1', 'solution', 'Q2 reconstruída de esboço de aluno.', 278394, 9),
  ('PEF3201-2023-P3_enunciado.pdf', 'exam', '2023/2', 'statement', null, 387617, 10),
  ('PEF3201-2023-P3_resolucao.pdf', 'exam', '2023/2', 'solution', null, 523093, 11),
  ('PEF3201-P3-bloco-flexao_enunciado.pdf', 'block', 'Tensões na flexão', 'statement', null, 155087, 12),
  ('PEF3201-P3-bloco-flexao_resolucao.pdf', 'block', 'Tensões na flexão', 'solution', null, 203243, 13),
  ('PEF3201-P3-bloco-deslocamentos_enunciado.pdf', 'block', 'Deslocamentos em estruturas isostáticas', 'statement', null, 205865, 14),
  ('PEF3201-P3-bloco-deslocamentos_resolucao.pdf', 'block', 'Deslocamentos em estruturas isostáticas', 'solution', null, 292927, 15),
  ('PEF3201-P3-bloco-hiperestaticas_enunciado.pdf', 'block', 'Hiperestáticas: vigas contínuas, pórticos e tirantes', 'statement', null, 342063, 16),
  ('PEF3201-P3-bloco-hiperestaticas_resolucao.pdf', 'block', 'Hiperestáticas: vigas contínuas, pórticos e tirantes', 'solution', null, 734524, 17),
  ('PEF3201-P3-avulsas_enunciado.pdf', 'mock', 'Questões avulsas', 'statement', null, 652812, 18),
  ('PEF3201-P3-avulsas_resolucao.pdf', 'mock', 'Questões avulsas', 'solution', null, 1152594, 19)
) as files (file, kind, title, version, note, size_bytes, position);

delete from public.fuja_files where subject_slug = 'mecanica-fluidos-1' and exam = 'p2';
insert into public.fuja_files (subject_slug, exam, path, kind, title, version, note, size_bytes, position)
select 'mecanica-fluidos-1', 'p2', 'mecanica-fluidos-1/p2/' || file, kind, title, version, note, size_bytes, position
from (values
  ('PME3230-2025-P2_enunciado.pdf', 'exam', '2025', 'statement', null, 192077, 1),
  ('PME3230-2025-P2_resolucao.pdf', 'exam', '2025', 'solution', null, 322210, 2),
  ('PME3230-2024-P2_enunciado.pdf', 'exam', '2024', 'statement', null, 532019, 3),
  ('PME3230-2024-P2_resolucao.pdf', 'exam', '2024', 'solution', null, 783023, 4),
  ('PME3230-2023-P2_enunciado.pdf', 'exam', '2023', 'statement', null, 269877, 5),
  ('PME3230-2023-P2_resolucao.pdf', 'exam', '2023', 'solution', null, 348046, 6),
  ('PME3230-2019-P2_enunciado.pdf', 'exam', '2019', 'statement', null, 195640, 7),
  ('PME3230-2019-P2_resolucao.pdf', 'exam', '2019', 'solution', null, 257366, 8)
) as files (file, kind, title, version, note, size_bytes, position);

delete from public.fuja_files where subject_slug = 'mecanica-fluidos-1' and exam = 'p3';
insert into public.fuja_files (subject_slug, exam, path, kind, title, version, note, size_bytes, position)
select 'mecanica-fluidos-1', 'p3', 'mecanica-fluidos-1/p3/' || file, kind, title, version, note, size_bytes, position
from (values
  ('PME3230-P3-guia.pdf', 'guide', 'Guia da P3', null, null, 104323, 1),
  ('PME3230-2025-P3_enunciado.pdf', 'exam', '2025', 'statement', null, 461996, 2),
  ('PME3230-2025-P3_resolucao.pdf', 'exam', '2025', 'solution', null, 646830, 3),
  ('PME3230-2024-P3_enunciado.pdf', 'exam', '2024', 'statement', null, 2774987, 4),
  ('PME3230-2024-P3_resolucao.pdf', 'exam', '2024', 'solution', null, 2887191, 5),
  ('PME3230-2023-P3_enunciado.pdf', 'exam', '2023', 'statement', null, 972274, 6),
  ('PME3230-2023-P3_resolucao.pdf', 'exam', '2023', 'solution', null, 1054794, 7),
  ('PME3230-P3-bloco-volume-controle_enunciado.pdf', 'block', 'Quantidade de movimento no volume de controle', 'statement', null, 968672, 8),
  ('PME3230-P3-bloco-volume-controle_resolucao.pdf', 'block', 'Quantidade de movimento no volume de controle', 'solution', null, 1028738, 9),
  ('PME3230-P3-bloco-diferencial_enunciado.pdf', 'block', 'Escoamento laminar por Navier-Stokes', 'statement', null, 853746, 10),
  ('PME3230-P3-bloco-diferencial_resolucao.pdf', 'block', 'Escoamento laminar por Navier-Stokes', 'solution', null, 1002624, 11),
  ('PME3230-P3-bloco-instalacoes_enunciado.pdf', 'block', 'Instalações com bomba e perdas de carga', 'statement', null, 2386887, 12),
  ('PME3230-P3-bloco-instalacoes_resolucao.pdf', 'block', 'Instalações com bomba e perdas de carga', 'solution', null, 2548711, 13),
  ('PME3230-P3-avulsas_enunciado.pdf', 'mock', 'Questões avulsas', 'statement', null, 4149979, 14),
  ('PME3230-P3-avulsas_resolucao.pdf', 'mock', 'Questões avulsas', 'solution', null, 4501790, 15)
) as files (file, kind, title, version, note, size_bytes, position);
