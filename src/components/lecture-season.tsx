import { StyleSheet, View } from 'react-native';

import { Fonts, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { webClass } from '@/lib/web-class';

import { Section } from './section';
import { ThemedText } from './themed-text';

// A temporada de Aulas Magnas da página Minerva: um ingresso para cada uma das seis do ano. É o
// calendário de referência do site antigo; a data e o convidado entram quando forem anunciados.
const seasons = [
  { title: '1º semestre', months: ['Março', 'Maio', 'Junho'] },
  { title: '2º semestre', months: ['Agosto', 'Outubro', 'Dezembro'] },
];

export function LectureSeason() {
  const theme = useTheme();
  return (
    <Section tone="night" title="Seis Aulas Magnas por ano">
      <ThemedText type="lead" style={styles.lead}>
        A temporada que o Grêmio quer montar: três por semestre, num auditório grande da Poli, com
        convidados da engenharia, do mercado e da política.
      </ThemedText>
      <View style={styles.seasons}>
        {seasons.map((season) => (
          <View key={season.title} style={styles.season}>
            <ThemedText type="heading" role="heading" aria-level={3}>
              {season.title}
            </ThemedText>
            <View role="list" style={styles.tickets}>
              {season.months.map((month, index) => (
                <View
                  key={month}
                  role="listitem"
                  style={[
                    styles.ticket,
                    { backgroundColor: theme.selected },
                    webClass('ticket', index % 2 === 1 && 'ticket-odd'),
                  ]}>
                  <ThemedText themeColor="onSelected" style={styles.month}>
                    {month}
                  </ThemedText>
                  <ThemedText type="small" themeColor="onSelected">
                    Convidado a anunciar
                  </ThemedText>
                </View>
              ))}
            </View>
          </View>
        ))}
      </View>
      <ThemedText type="small" themeColor="textSecondary">
        [A CONFERIR: calendário de referência do site antigo. A PREENCHER: data, local e convidado]
      </ThemedText>
    </Section>
  );
}

const styles = StyleSheet.create({
  lead: {
    maxWidth: 680,
  },
  seasons: {
    gap: Spacing.five,
    paddingVertical: Spacing.two,
  },
  season: {
    gap: Spacing.three,
  },
  tickets: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.three,
  },
  ticket: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 220,
    paddingVertical: 22,
    paddingHorizontal: 30,
  },
  month: {
    fontFamily: Fonts.heading,
    fontSize: 34,
    lineHeight: 38,
    letterSpacing: -1,
  },
});
