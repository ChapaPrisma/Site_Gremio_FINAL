-- Área de cada matéria do Fuja: as engenharias que a têm, como o site antigo mostrava
-- ("Elétrica e Computação"). A tela mostra na linha de baixo do nome. Vem da lista SUBJECTS de
-- scripts/fujas/catalogo.mjs, que passa a gravar esta coluna; ainda não conferida.

alter table public.fuja_subjects add column area text;

update public.fuja_subjects s
set area = v.area
from (values
  ('algebra-linear-2', 'Comum a quase todas as engenharias'),
  ('calculo-2', 'Comum a quase todas as engenharias'),
  ('fisica-2', 'Comum a quase todas as engenharias'),
  ('mecanica-1', 'Comum a quase todas as engenharias'),
  ('algoritmos-ed', 'Elétrica e Computação'),
  ('lab-poo', 'Elétrica e Computação'),
  ('sistemas-digitais-1', 'Elétrica e Computação'),
  ('materiais', 'Materiais, Metalúrgica, Química, Minas e Petróleo'),
  ('calculo-4', 'Comum a quase todas as engenharias'),
  ('estatistica', 'Comum a quase todas as engenharias'),
  ('fisica-4', 'Comum a quase todas as engenharias'),
  ('circuitos-2', 'Elétrica e Computação'),
  ('eletromagnetismo', 'Elétrica e Computação'),
  ('sistemas-digitais-2', 'Elétrica e Computação'),
  ('resistencia-materiais-1', 'Civil e Ambiental'),
  ('mecanica-fluidos-1', 'Mecânica, Mecatrônica, Naval e Produção')
) as v (slug, area)
where s.slug = v.slug;

alter table public.fuja_subjects
  alter column area set not null,
  add constraint fuja_subjects_area_check check (length(trim(area)) > 0);
