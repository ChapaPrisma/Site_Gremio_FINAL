import { StyleSheet, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import type { CachedData } from '@/hooks/use-cached-data';
import { rangeLabel, upcoming, type CalendarEvent } from '@/lib/calendar';

import { DataStatus } from './data-status';
import { Section } from './section';
import { TextLink } from './text-link';
import { ThemedText } from './themed-text';

// As próximas datas da Agenda, na área do aluno.
export function NextDates({
  state,
  today,
}: {
  state: CachedData<CalendarEvent[]>;
  today: string | undefined;
}) {
  const events = today && state.status === 'ready' ? upcoming(state.data, today).slice(0, 5) : [];
  return (
    <Section
      tone="yellow"
      title="Próximas datas"
      split
      aside={
        <TextLink href="/agenda" type="strong">
          Abrir a agenda e receber avisos
        </TextLink>
      }>
      <DataStatus state={state} error="Não foi possível carregar as datas." inline />
      {state.status === 'ready' && events.length === 0 && (
        <ThemedText>Nenhuma data cadastrada daqui para a frente.</ThemedText>
      )}
      {events.length > 0 && (
        <View role="list" style={styles.dates}>
          {events.map((event) => (
            <View key={event.id} role="listitem" style={styles.date}>
              <ThemedText type="heading" style={styles.when}>
                {rangeLabel(event)}
              </ThemedText>
              <ThemedText style={styles.what}>{event.title}</ThemedText>
            </View>
          ))}
        </View>
      )}
    </Section>
  );
}

const styles = StyleSheet.create({
  dates: {
    gap: Spacing.three,
  },
  date: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: Spacing.four,
  },
  when: {
    flexBasis: 300,
  },
  what: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 260,
    fontSize: 19,
  },
});
