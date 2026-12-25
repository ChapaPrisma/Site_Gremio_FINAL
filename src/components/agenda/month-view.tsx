import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { markOf } from '@/art/track-marks';
import { Chip } from '@/components/chip';
import { IconButton } from '@/components/icon-button';
import { ThemedText } from '@/components/themed-text';
import { TrackMark } from '@/components/track-mark';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import {
  dayLabel,
  eventsOn,
  monthGrid,
  monthLabel,
  nextAfter,
  rangeLabel,
  weekdayOf,
  weekdays,
  type CalendarEvent,
} from '@/lib/calendar';
import type { Track } from '@/lib/tracks';
import { webClass } from '@/lib/web-class';

import { EventItems } from './event-items';

// Um mês em grade. A data importante aparece no dia com o logo (e o título, na tela larga); a
// discreta é só um ponto da cor da trilha. Nos dias seguintes de um evento, uma faixa.
export function MonthView({
  events,
  tracks,
  today,
  month,
  selected,
  onSelect,
  onChangeMonth,
}: {
  events: CalendarEvent[];
  tracks: ReadonlyMap<string, Track>;
  today: string;
  month: string;
  selected: string;
  onSelect: (date: string) => void;
  onChangeMonth: (count: number) => void;
}) {
  const theme = useTheme();
  const wide = useWindowDimensions().width >= 900;
  const dayEvents = eventsOn(events, selected);
  const next = dayEvents.length === 0 ? nextAfter(events, selected) : undefined;
  const heading = dayLabel(selected);

  return (
    <View style={styles.month}>
      <View style={styles.nav}>
        <ThemedText
          type="subtitle"
          role="heading"
          aria-level={2}
          aria-live="polite"
          style={styles.name}>
          {monthLabel(month)}
        </ThemedText>
        <View style={styles.arrows}>
          <IconButton name="previous" label="Mês anterior" onPress={() => onChangeMonth(-1)} />
          <IconButton name="next" label="Próximo mês" onPress={() => onChangeMonth(1)} />
          <Chip role="button" onPress={() => onSelect(today)}>
            Hoje
          </Chip>
        </View>
      </View>

      <View>
        <View style={styles.week}>
          {weekdays.map((name) => (
            <View key={name} style={styles.cell} aria-label={name}>
              <ThemedText type="smallBold" style={styles.weekday}>
                {name.slice(0, 3)}
              </ThemedText>
            </View>
          ))}
        </View>
        {monthGrid(month).map((week) => (
          <View key={week[0]} style={styles.week}>
            {week.map((date) => {
              const onDay = eventsOn(events, date);
              const isSelected = date === selected;
              const isToday = date === today;
              const count = onDay.length;
              return (
                <Pressable
                  key={date}
                  role="button"
                  aria-label={`${dayLabel(date)}${isToday ? ', hoje' : ''}${count ? `: ${count} ${count === 1 ? 'data' : 'datas'}` : ''}`}
                  aria-pressed={isSelected}
                  onPress={() => onSelect(date)}
                  style={styles.cell}>
                  <View
                    style={[
                      styles.day,
                      wide && styles.dayWide,
                      { borderColor: isSelected ? theme.border : theme.backgroundElement },
                      webClass('day'),
                    ]}>
                    <View style={styles.top}>
                      <ThemedText
                        type={isToday ? 'smallBold' : 'small'}
                        themeColor={date.slice(0, 7) === month ? 'text' : 'textSecondary'}
                        style={isToday && styles.today}>
                        {Number(date.slice(8))}
                      </ThemedText>
                      <View style={styles.dots}>
                        {onDay
                          .filter((event) => !event.important)
                          .slice(0, wide ? 4 : 2)
                          .map((event) => (
                            <View
                              key={event.id}
                              style={[
                                styles.dot,
                                { backgroundColor: markOf(tracks.get(event.track)!).color },
                              ]}
                            />
                          ))}
                      </View>
                    </View>
                    <View style={[styles.marks, wide && styles.marksWide]}>
                      {onDay
                        .filter((event) => event.important)
                        .slice(0, 2)
                        .map((event) => {
                          const track = tracks.get(event.track)!;
                          // O logo no primeiro dia e, na semana seguinte, no domingo.
                          const starts = event.startsOn === date || weekdayOf(date) === 0;
                          if (!starts) {
                            return (
                              <View
                                key={event.id}
                                style={[
                                  styles.band,
                                  wide && styles.bandWide,
                                  {
                                    backgroundColor: markOf(track).color,
                                    borderColor: theme.border,
                                  },
                                ]}
                              />
                            );
                          }
                          return (
                            <View key={event.id} style={wide && styles.label}>
                              <TrackMark track={track} style={styles.mark} />
                              {wide && (
                                <ThemedText type="small" numberOfLines={2} style={styles.title}>
                                  {event.title}
                                </ThemedText>
                              )}
                            </View>
                          );
                        })}
                    </View>
                  </View>
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>
      <ThemedText type="small" themeColor="textSecondary">
        O logo é uma data importante para você; o ponto, uma discreta. Toque num dia para ver quais.
      </ThemedText>

      <View style={styles.selectedDay}>
        <ThemedText type="heading" role="heading" aria-level={3}>
          {heading[0].toUpperCase()}
          {heading.slice(1)}
        </ThemedText>
        {dayEvents.length > 0 ? (
          <EventItems events={dayEvents} tracks={tracks} />
        ) : (
          <ThemedText themeColor="textSecondary">Nenhuma data neste dia.</ThemedText>
        )}
        {next && (
          <Pressable role="button" onPress={() => onSelect(next.startsOn)} style={styles.nextDate}>
            <ThemedText type="bold" themeColor="link" style={styles.link}>
              Próxima data: {next.title}, {rangeLabel(next)}
            </ThemedText>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  month: {
    gap: Spacing.three,
    marginTop: Spacing.two,
  },
  nav: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.three,
  },
  name: {
    flexShrink: 1,
  },
  arrows: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  week: {
    flexDirection: 'row',
  },
  cell: {
    flex: 1,
    minWidth: 0,
    padding: 2,
  },
  weekday: {
    paddingLeft: Spacing.one,
  },
  day: {
    minHeight: 62,
    borderWidth: 2,
    paddingVertical: 3,
    paddingHorizontal: 5,
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  dayWide: {
    minHeight: 112,
    paddingHorizontal: 8,
  },
  top: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dots: {
    flexDirection: 'row',
    gap: 2,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  marks: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-end',
    gap: 2,
    minHeight: 20,
  },
  marksWide: {
    flexDirection: 'column',
    flexWrap: 'nowrap',
    alignItems: 'stretch',
    gap: 4,
  },
  label: {
    flexDirection: 'row',
    gap: 6,
  },
  mark: {
    width: 20,
    height: 20,
  },
  title: {
    flex: 1,
    fontSize: 13,
    lineHeight: 16,
  },
  band: {
    // Sai da margem do dia, para a faixa parecer uma só. O fio mostra a faixa quando a cor de quem
    // marca se confunde com o fundo.
    height: 8,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    flexGrow: 1,
    marginHorizontal: -10,
    marginBottom: 4,
  },
  bandWide: {
    flexGrow: 0,
    marginHorizontal: -12,
    marginBottom: 12,
  },
  today: {
    textDecorationLine: 'underline',
  },
  selectedDay: {
    gap: Spacing.three,
    marginTop: Spacing.two,
  },
  nextDate: {
    minHeight: 44,
    justifyContent: 'center',
  },
  link: {
    textDecorationLine: 'underline',
  },
});
