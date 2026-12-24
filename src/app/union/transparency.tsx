import { StyleSheet, View } from 'react-native';

import { BlankSheet } from '@/components/blank-sheet';
import { ButtonLink } from '@/components/button-link';
import { DataStatus } from '@/components/data-status';
import { PageHead, pageMetadata, type PageInfo } from '@/components/page-head';
import { RuledRow } from '@/components/ruled-row';
import { Screen } from '@/components/screen';
import { Section } from '@/components/section';
import { TextLink } from '@/components/text-link';
import { ThemedText } from '@/components/themed-text';
import { Fonts, MaxTextWidth, Spacing } from '@/constants/theme';
import { useCachedData } from '@/hooks/use-cached-data';
import { useTheme } from '@/hooks/use-theme';
import { monthLabel } from '@/lib/calendar';
import {
  fetchLedgerEntries,
  formatMoney,
  readCachedLedgerEntries,
  summarize,
  type StatementLine,
} from '@/lib/ledger';

// Saldo, mês a mês e extrato das contas do Grêmio. Os lançamentos vêm de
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
    <Screen title="Transparência" back={{ href: '/union', label: 'O Grêmio' }} cover="jar">
      <PageHead title={page.title} />
      <Section>
        <ThemedText type="lead" style={styles.intro}>
          As receitas e despesas do Grêmio, uma por linha. O saldo é a soma do que foi publicado
          aqui.
        </ThemedText>
        <ThemedText themeColor="textSecondary" style={styles.intro}>
          [A PREENCHER: a partir de que data as contas são publicadas e quanto o Grêmio tinha em
          caixa nesse dia]
        </ThemedText>
        <DataStatus
          state={state}
          error="Não foi possível carregar as contas."
          offline="Sem conexão: mostrando as contas salvas neste aparelho."
        />
        {summary && summary.lines.length === 0 && (
          <>
            <ThemedText type="heading">Nenhum lançamento foi publicado ainda.</ThemedText>
            <ThemedText style={styles.intro}>
              Este é o extrato que vai ficar aqui, com o saldo depois de cada linha. A diretoria do
              Grêmio vai lançar pelo próprio site quando ele tiver login.
            </ThemedText>
            <BlankSheet
              label="Colunas do extrato"
              columns={['Data', 'O que foi', 'Valor', 'Saldo']}
            />
          </>
        )}
      </Section>

      {summary && summary.lines.length > 0 && (
        <>
          <Section tone="yellow">
            <ThemedText style={styles.balance} themeColor="heading">
              Saldo: {formatMoney(summary.balance)}
            </ThemedText>
            <ThemedText type="lead">
              Receitas de {formatMoney(summary.income)} e despesas de {formatMoney(summary.expense)}
              , em {summary.lines.length}{' '}
              {summary.lines.length === 1 ? 'lançamento' : 'lançamentos'}, de{' '}
              {formatDate(summary.lines[0].occurredOn)} a{' '}
              {formatDate(summary.lines.at(-1)!.occurredOn)}.
            </ThemedText>
          </Section>

          <Section title="Mês a mês">
            <View>
              {summary.months.map((month) => (
                <RuledRow key={month.month} level={3} title={monthLabel(month.month)}>
                  <ThemedText style={styles.numbers}>
                    Receitas {formatMoney(month.income)} · Despesas {formatMoney(month.expense)} ·
                    Saldo no fim do mês {formatMoney(month.balance)}
                  </ThemedText>
                </RuledRow>
              ))}
            </View>
          </Section>

          <Section tone="ice" title="Extrato">
            <ThemedText themeColor="textSecondary" style={styles.intro}>
              Do lançamento mais novo para o mais antigo, com o saldo logo depois de cada um.
            </ThemedText>
            <View role="list" style={styles.list}>
              {[...summary.lines].reverse().map((line) => (
                <Line key={line.id} line={line} />
              ))}
            </View>
          </Section>
        </>
      )}

      <Section tone="yellow" title="Quem vota por você" split>
        <ThemedText type="lead">
          Transparência também é saber quem representa os alunos nos colegiados da Escola e o que
          leva para lá.
        </ThemedText>
        <ButtonLink href={{ pathname: '/union/[slug]', params: { slug: 'representacao' } }} outline>
          Representação discente
        </ButtonLink>
      </Section>

      <Section>
        <ThemedText>
          Viu algo estranho nas contas? Pergunte pelo{' '}
          <TextLink href="/guide/demands">formulário de demandas</TextLink>.
        </ThemedText>
      </Section>
    </Screen>
  );
}

function Line({ line }: { line: StatementLine }) {
  const theme = useTheme();
  const sign = line.kind === 'income' ? '+' : '−';
  return (
    <View role="listitem" style={[styles.line, { borderColor: theme.backgroundSelected }]}>
      <ThemedText type="bold" themeColor="heading" style={styles.amount}>
        {sign} {formatMoney(line.amount)}
      </ThemedText>
      <View style={styles.lineText}>
        <ThemedText>{line.description}</ThemedText>
        <ThemedText type="small" themeColor="textSecondary" style={styles.numbers}>
          {formatDate(line.occurredOn)} · {line.kind === 'income' ? 'Receita' : 'Despesa'} ·{' '}
          {line.category} · Saldo depois: {formatMoney(line.balance)}
        </ThemedText>
      </View>
    </View>
  );
}

// "2027-03-01" -> "01/03/2027"
function formatDate(date: string) {
  return date.split('-').reverse().join('/');
}

const styles = StyleSheet.create({
  intro: {
    maxWidth: MaxTextWidth,
  },
  balance: {
    fontFamily: Fonts.heading,
    fontSize: 34,
    lineHeight: 40,
    letterSpacing: -0.8,
    fontVariant: ['tabular-nums'],
  },
  numbers: {
    fontVariant: ['tabular-nums'],
  },
  list: {
    gap: 0,
  },
  line: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: Spacing.four,
    borderTopWidth: 1,
    paddingVertical: Spacing.three,
  },
  amount: {
    flexBasis: 150,
    fontVariant: ['tabular-nums'],
  },
  lineText: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 240,
  },
});
