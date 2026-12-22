-- Transparência: cada receita e despesa do Grêmio. Leitura pública; pela API ninguém escreve.
-- Ver docs/backend.md (Transparência).
--
-- Começa vazia. Saldo, extrato e mês a mês são calculados no aparelho a partir destas linhas
-- (src/lib/ledger.ts). A dívida do Grêmio não está aqui: o valor ainda vai ser confirmado com o
-- usuário. Quando estiver, os pagamentos dela entram como despesa da categoria 'Dívida'.
--
-- Depois do login (decisão 0004), quem lança é a diretoria do Grêmio, com a permissão checada no
-- servidor. Quem lançou cada linha vai para um registro interno (schema private), não para uma
-- coluna pública: o site antigo guardava o e-mail de quem lançou, e isso não vem.
-- LGPD: a descrição nunca leva o nome de uma pessoa física (quem recebeu, quem pagou). Comprovantes
-- ficam de fora por enquanto, porque podem ter CPF e endereço.

create table public.ledger_entries (
  id bigint generated always as identity primary key,
  occurred_on date not null,
  -- income (receita) ou expense (despesa).
  kind text not null check (kind in ('income', 'expense')),
  amount numeric(12, 2) not null check (amount > 0),
  category text not null check (category in (
    'Eventos', 'Serviços', 'Loja', 'Projetos', 'Patrocínio', 'Doações',
    'Estrutura e manutenção', 'Pessoal', 'Taxas e impostos', 'Dívida', 'Outros')),
  description text not null check (length(trim(description)) between 2 and 200),
  created_at timestamptz not null default now()
);

create index ledger_entries_occurred on public.ledger_entries (occurred_on, id);

comment on table public.ledger_entries is
  'Receitas e despesas do Grêmio (Transparência). A diretoria vai lançar depois do login. Sem nome de pessoa na descrição. Ver docs/backend.md.';

alter table public.ledger_entries enable row level security;

create policy "Contas do Grêmio são públicas"
  on public.ledger_entries for select
  to anon, authenticated
  using (true);
