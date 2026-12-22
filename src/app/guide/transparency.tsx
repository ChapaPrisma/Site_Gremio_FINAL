import { Link } from 'expo-router';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { PageHead, pageMetadata, type PageInfo } from '@/components/page-head';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useCachedData } from '@/hooks/use-cached-data';
import { monthLabel } from '@/lib/calendar';
import {
  fetchLedgerEntries,
  formatMoney,
  readCachedLedgerEntries,
  summarize,
  type StatementLine,
} from '@/lib/ledger';

// Tela provisória: saldo, mês a mês e extrato das contas do Grêmio. Os lançamentos vêm de
// public.ledger_entries; as contas são feitas em src/lib/ledger.ts. Só leitura: a diretoria vai
// lançar depois que o site tiver login.

const page: PageInfo = {
  title: 'Transparência',
  description:
    'As contas do Grêmio Politécnico: saldo, receitas e despesas de cada mês e o extrato com cada lançamento.',
};

export const generateMetadata = () => pageMetadata(page);

export default function TransparencyScreen() {
  const state = useCachedData(fetchLedgerEntries, readCachedLedgerEntries);
  const summary = state.status === 'ready' ? summarize(state.data) : null;

  return (
    <Screen>
      <PageHead title={page.title} />
      <Link href={{ pathname: '/guide/[slug]', params: { slug: 'gremio' } }}>
        <ThemedText type="linkPrimary">← O Grêmio</ThemedText>
      </Link>
      <ThemedText type="title" role="heading" aria-level={1}>
        Transparência
      </ThemedText>
      <ThemedText>
        As receitas e despesas do Grêmio, uma por linha. O saldo é a soma do que foi publicado aqui.
      </ThemedText>
      <ThemedText themeColor="textSecondary">
        [A PREENCHER: a partir de que data as contas são publicadas e quanto o Grêmio tinha em caixa
        nesse dia]
      </ThemedText>

      {state.status === 'loading' && <ActivityIndicator accessibilityLabel="Carregando" />}
      {state.status === 'error' && (
        <ThemedText>Não foi possível carregar as contas. Tente de novo mais tarde.</ThemedText>
      )}
      {state.status === 'ready' && state.offline && (
        <ThemedText themeColor="textSecondary">
          Sem conexão: mostrando as contas salvas neste aparelho.
        </ThemedText>
      )}

      {summary && summary.lines.length === 0 && (
        <ThemedText>
          Nenhum lançamento foi publicado ainda. A diretoria do Grêmio vai lançar pelo próprio site
          quando ele tiver login.
        </ThemedText>
      )}

      {summary && summary.lines.length > 0 && (
        <>
          <View style={styles.section}>
            <ThemedText type="subtitle" role="heading" aria-level={2}>
              Saldo
            </ThemedText>
            <ThemedText>
              <ThemedText type="smallBold">Saldo: </ThemedText>
              {formatMoney(summary.balance)}
            </ThemedText>
            <ThemedText>
              <ThemedText type="smallBold">Receitas: </ThemedText>
              {formatMoney(summary.income)}
            </ThemedText>
            <ThemedText>
              <ThemedText type="smallBold">Despesas: </ThemedText>
              {formatMoney(summary.expense)}
            </ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              Somando {summary.lines.length}{' '}
              {summary.lines.length === 1 ? 'lançamento' : 'lançamentos'}, de{' '}
              {formatDate(summary.lines[0].occurredOn)} a{' '}
              {formatDate(summary.lines.at(-1)!.occurredOn)}.
            </ThemedText>
          </View>

          <View style={styles.section}>
            <ThemedText type="subtitle" role="heading" aria-level={2}>
              Mês a mês
            </ThemedText>
            <View role="list" style={styles.list}>
              {summary.months.map((month) => (
                <View key={month.month} role="listitem" style={styles.item}>
                  <ThemedText type="smallBold">{monthLabel(month.month)}</ThemedText>
                  <ThemedText type="small">
                    Receitas {formatMoney(month.income)} · Despesas {formatMoney(month.expense)} ·
                    Saldo no fim do mês {formatMoney(month.balance)}
                  </ThemedText>
                </View>
              ))}
            </View>
          </View>

          <View style={styles.section}>
            <ThemedText type="subtitle" role="heading" aria-level={2}>
              Extrato
            </ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              Do lançamento mais novo para o mais antigo, com o saldo logo depois de cada um.
            </ThemedText>
            <View role="list" style={styles.list}>
              {[...summary.lines].reverse().map((line) => (
                <Line key={line.id} line={line} />
              ))}
            </View>
          </View>
        </>
      )}

      <ThemedText>
        Viu algo estranho nas contas? Pergunte pelo{' '}
        <Link href="/guide/demands">
          <ThemedText type="linkPrimary">formulário de demandas</ThemedText>
        </Link>
        .
      </ThemedText>
    </Screen>
  );
}

function Line({ line }: { line: StatementLine }) {
  const sign = line.kind === 'income' ? '+' : '−';
  return (
    <View role="listitem" style={styles.item}>
      <ThemedText>
        <ThemedText type="smallBold">
          {sign} {formatMoney(line.amount)}
        </ThemedText>{' '}
        {line.description}
      </ThemedText>
      <ThemedText type="small" themeColor="textSecondary">
        {formatDate(line.occurredOn)} · {line.kind === 'income' ? 'Receita' : 'Despesa'} ·{' '}
        {line.category} · Saldo depois: {formatMoney(line.balance)}
      </ThemedText>
    </View>
  );
}

// "2027-03-01" -> "01/03/2027"
function formatDate(date: string) {
  return date.split('-').reverse().join('/');
}

const styles = StyleSheet.create({
  section: {
    gap: Spacing.two,
  },
  list: {
    gap: Spacing.three,
  },
  item: {
    gap: Spacing.half,
  },
});
