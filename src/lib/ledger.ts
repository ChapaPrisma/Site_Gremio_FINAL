import { readCachedJson, writeCachedJson } from './cache';
import { supabase } from './supabase';

// Contas do Grêmio (Transparência), da tabela public.ledger_entries. Só leitura: depois do login,
// a diretoria do Grêmio vai lançar. Saldo, extrato e mês a mês são calculados aqui, a partir das
// linhas; o banco não guarda totais.

export type EntryKind = 'income' | 'expense';

export type LedgerEntry = {
  id: number;
  occurredOn: string;
  kind: EntryKind;
  amount: number;
  category: string;
  description: string;
};

// Uma linha do extrato, com o saldo logo depois dela.
export type StatementLine = LedgerEntry & { balance: number };

export type MonthSummary = {
  // AAAA-MM
  month: string;
  income: number;
  expense: number;
  // Saldo no fim do mês.
  balance: number;
};

export type LedgerSummary = {
  income: number;
  expense: number;
  balance: number;
  // Da mais antiga para a mais nova.
  lines: StatementLine[];
  months: MonthSummary[];
};

const cacheKey = 'ledger:entries';

type Row = {
  id: number;
  occurred_on: string;
  kind: EntryKind;
  amount: number | string;
  category: string;
  description: string;
};

export async function fetchLedgerEntries(): Promise<LedgerEntry[]> {
  const { data, error } = await supabase
    .from('ledger_entries')
    .select('id, occurred_on, kind, amount, category, description')
    .order('occurred_on')
    .order('id');
  if (error) throw error;

  const entries = (data as Row[]).map((row) => ({
    id: row.id,
    occurredOn: row.occurred_on,
    kind: row.kind,
    // numeric chega como texto ou número, conforme o valor; em centavos não há arredondamento.
    amount: Number(row.amount),
    category: row.category,
    description: row.description,
  }));
  await writeCachedJson(cacheKey, entries);
  return entries;
}

export function readCachedLedgerEntries(): Promise<LedgerEntry[] | null> {
  return readCachedJson<LedgerEntry[]>(cacheKey);
}

// As contas são feitas em centavos inteiros, para 0,1 + 0,2 dar 0,30.
const cents = (value: number) => Math.round(value * 100);

export function summarize(entries: LedgerEntry[]): LedgerSummary {
  const sorted = [...entries].sort(
    (a, b) => a.occurredOn.localeCompare(b.occurredOn) || a.id - b.id,
  );
  let income = 0;
  let expense = 0;
  const lines: StatementLine[] = [];
  const months: MonthSummary[] = [];

  for (const entry of sorted) {
    const value = cents(entry.amount);
    if (entry.kind === 'income') income += value;
    else expense += value;
    const balance = income - expense;
    lines.push({ ...entry, balance: balance / 100 });

    const month = entry.occurredOn.slice(0, 7);
    let current = months.at(-1);
    if (current?.month !== month) {
      current = { month, income: 0, expense: 0, balance: 0 };
      months.push(current);
    }
    if (entry.kind === 'income') current.income += value / 100;
    else current.expense += value / 100;
    current.balance = balance / 100;
  }

  return {
    income: income / 100,
    expense: expense / 100,
    balance: (income - expense) / 100,
    lines,
    months: months.map((m) => ({
      ...m,
      income: cents(m.income) / 100,
      expense: cents(m.expense) / 100,
    })),
  };
}

const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
export const formatMoney = (value: number) => currency.format(value);
