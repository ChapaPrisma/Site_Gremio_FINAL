import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { formatTime, weekdayNames, type Room, type TimetableBlock } from '@/lib/timetable';

// Uma grade, dia por dia: cabe em celular pequeno e sai bem na impressão. Uma tabela de dias por
// horas não caberia em 375 px.
export function TimetableDays({
  blocks,
  rooms,
}: {
  blocks: TimetableBlock[];
  rooms: Map<number, Room>;
}) {
  const days = [...new Set(blocks.map((block) => block.day))];
  return (
    <View style={styles.days}>
      {days.map((day) => (
        <View key={day} style={styles.day}>
          <ThemedText type="smallBold" role="heading" aria-level={3}>
            {weekdayNames[day][0].toUpperCase()}
            {weekdayNames[day].slice(1)}
          </ThemedText>
          <View role="list" style={styles.list}>
            {blocks
              .filter((block) => block.day === day)
              .map((block) => {
                const room = block.roomId === null ? undefined : rooms.get(block.roomId);
                return (
                  <ThemedText
                    key={`${block.subjectCode}-${block.sectionCode}-${block.start}`}
                    role="listitem"
                    type="small">
                    <ThemedText type="smallBold">
                      {formatTime(block.start)}–{formatTime(block.end)}
                    </ThemedText>{' '}
                    {block.subjectCode} {block.subjectName}, turma {block.sectionCode} ·{' '}
                    {room ? `${room.building} ${room.name}` : 'sala a definir'}
                    {block.conflict ? ' · choca com outra aula' : ''}
                  </ThemedText>
                );
              })}
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  days: {
    gap: Spacing.three,
  },
  day: {
    gap: Spacing.one,
  },
  list: {
    gap: Spacing.one,
  },
});
