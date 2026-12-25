import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { TrackMark } from '@/components/track-mark';
import { Spacing } from '@/constants/theme';
import { rangeLabel, type CalendarEvent } from '@/lib/calendar';
import type { Track } from '@/lib/tracks';

// As datas escritas, cada uma com o logo de quem marca. As importantes ficam em negrito.
export function EventItems({
  events,
  tracks,
}: {
  events: CalendarEvent[];
  tracks: ReadonlyMap<string, Track>;
}) {
  return (
    <View role="list" style={styles.events}>
      {events.map((event) => (
        <View key={event.id} role="listitem" style={styles.event}>
          <TrackMark track={tracks.get(event.track)!} label={event.track} style={styles.mark} />
          <View style={styles.text}>
            <ThemedText type="bold" themeColor="heading" style={styles.date}>
              {rangeLabel(event)}
            </ThemedText>
            <View style={styles.what}>
              <ThemedText type={event.important ? 'bold' : 'default'}>{event.title}</ThemedText>
              {event.note && (
                <ThemedText type="small" themeColor="textSecondary">
                  {event.note}
                </ThemedText>
              )}
            </View>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  events: {
    gap: Spacing.three,
  },
  event: {
    flexDirection: 'row',
    gap: 14,
  },
  mark: {
    width: 36,
    height: 36,
  },
  text: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: Spacing.three,
  },
  date: {
    flexBasis: 250,
  },
  what: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 240,
  },
});
