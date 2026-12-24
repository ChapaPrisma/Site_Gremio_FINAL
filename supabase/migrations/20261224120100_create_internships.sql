-- Vagas de estágio de empresas parceiras. Leitura pública; pela API ninguém escreve. Começa vazia.
-- Ver docs/backend.md (Parcerias).
--
-- Depois do login (decisão 0004), quem escreve é a diretoria do Grêmio. O candidato se inscreve no
-- site da empresa: o Grêmio não recebe currículo nem dado de aluno (docs/lgpd.md).

create table public.internships (
  id bigint generated always as identity primary key,
  company text not null check (length(trim(company)) between 2 and 80),
  title text not null check (length(trim(title)) between 2 and 120),
  description text check (length(trim(description)) between 2 and 600),
  -- Cursos a que a vaga se dirige. Vazio: qualquer um.
  courses text[] not null default '{}',
  -- "São Paulo, híbrido".
  place text check (length(trim(place)) between 2 and 120),
  apply_url text not null check (apply_url ~ '^https://'),
  -- Último dia de inscrição (fuso de São Paulo). Vazio: até alguém apagar.
  closes_on date,
  created_at timestamptz not null default now()
);

comment on table public.internships is
  'Vagas de empresas parceiras. A diretoria vai escrever depois do login. Ver docs/backend.md.';

alter table public.internships enable row level security;

create policy "Vagas são públicas"
  on public.internships for select
  to anon, authenticated
  using (true);
