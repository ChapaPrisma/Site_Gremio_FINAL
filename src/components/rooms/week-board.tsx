import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing, Tones } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { formatTime, weekdayNames, type Room, type TimetableBlock } from '@/lib/timetable';
import { webClass } from '@/lib/web-class';

// Uma grade em quadro, os dias lado a lado e as horas de cima a baixo. Só na web larga: no celular,
// no app e na impressão vale a lista por dia (timetable-days.tsx), que cabe em 375 px.

const hourHeight = 62;

// Uma cor por disciplina, na ordem em que aparecem.
const colors = [
  { background: Tones.yellow.light.background, text: '#161c47' },
  { background: Tones.brand.light.background, text: '#ffffff' },
  { background: Tones.brick.light.background, text: '#ffffff' },
  { background: Tones.green.light.background, text: '#ffffff' },
  { background: Tones.sky.light.background, text: '#161c47' },
  { background: Tones.peach.light.background, text: '#161c47' },
  { background: Tones.lilac.light.background, text: '#161c47' },
  { background: Tones.mint.light.background, text: '#161c47' },
];

export function WeekBoard({
  blocks,
  rooms,
}: {
  blocks: TimetableBlock[];
  rooms: Map<number, Room>;
}) {
  const theme = useTheme();
  if (blocks.length === 0) return null;
  const days = [0, 1, 2, 3, 4, ...(blocks.some((block) => block.day === 5) ? [5] : [])];
  const first = Math.floor(Math.min(...blocks.map((block) => block.start)) / 60);
  const last = Math.ceil(Math.max(...blocks.map((block) => block.end)) / 60);
  const hours = Array.from({ length: last - first + 1 }, (_, index) => first + index);
  const codes = [
    ...new Set(blocks.filter((block) => !block.reserved).map((block) => block.subjectCode)),
  ];
  const top = (minute: number) => ((minute - first * 60) / 60) * hourHeight;

  return (
    <View style={[styles.board, webClass('week-board')]}>
      <View aria-hidden style={styles.hours}>
        {hours.map((hour) => (
          <ThemedText
            key={hour}
            type="small"
            themeColor="textSecondary"
            style={[styles.hour, { top: top(hour * 60) + 24 }]}>
            {hour}h
          </ThemedText>
        ))}
      </View>
      {days.map((day) => (
        <View key={day} style={styles.day}>
          <ThemedText type="smallBold" role="heading" aria-level={3}>
            {weekdayNames[day]}
          </ThemedText>
          <View
            role="list"
            aria-label={weekdayNames[day]}
            style={[
              styles.column,
              { height: (last - first) * hourHeight, backgroundColor: theme.backgroundElement },
            ]}>
            {hours.slice(1, -1).map((hour) => (
              <View
                key={hour}
                style={[
                  styles.rule,
                  { top: top(hour * 60), backgroundColor: theme.backgroundSelected },
                ]}
              />
            ))}
            {blocks
              .filter((block) => block.day === day)
              .map((block) => {
                const room = block.roomId === null ? undefined : rooms.get(block.roomId);
                const color = block.reserved
                  ? { background: theme.backgroundSelected, text: theme.text }
                  : colors[codes.indexOf(block.subjectCode) % colors.length];
                return (
                  <View
                    key={`${block.subjectCode}-${block.sectionCode}-${block.start}`}
                    role="listitem"
                    style={[
                      styles.block,
                      {
                        top: top(block.start) + 1,
                        height: ((block.end - block.start) / 60) * hourHeight - 2,
                        backgroundColor: color.background,
                      },
                      block.conflict && [styles.conflict, { borderColor: theme.danger }],
                    ]}>
                    <ThemedText type="smallBold" numberOfLines={1} style={{ color: color.text }}>
                      {block.subjectCode}
                    </ThemedText>
                    <ThemedText
                      type="small"
                      numberOfLines={3}
                      style={[styles.detail, { color: color.text }]}>
                      {formatTime(block.start)}–{formatTime(block.end)}
                      {block.reserved
                        ? ''
                        : `, ${room ? `${room.building} ${room.name}` : 'sala a definir'}`}
                      {block.conflict ? ', choca com outra aula' : ''}
                    </ThemedText>
                  </View>
                );
              })}
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  board: {
    flexDirection: 'row',
    gap: 3,
  },
  hours: {
    width: 40,
  },
  hour: {
    position: 'absolute',
    marginTop: -11,
  },
  day: {
    flex: 1,
    minWidth: 0,
    gap: Spacing.half,
  },
  column: {
    overflow: 'hidden',
  },
  rule: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
  },
  block: {
    position: 'absolute',
    left: 0,
    right: 0,
    overflow: 'hidden',
    paddingVertical: 4,
    paddingHorizontal: 10,
  },
  conflict: {
    borderWidth: 3,
    borderStyle: 'dashed',
    // Duas aulas na mesma hora: a segunda deixa ver a primeira.
    opacity: 0.85,
  },
  detail: {
    lineHeight: 18,
  },
});
