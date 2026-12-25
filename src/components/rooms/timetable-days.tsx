import { StyleSheet, View } from 'react-native';

import { RuledRow } from '@/components/ruled-row';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { formatTime, weekdayNames, type Room, type TimetableBlock } from '@/lib/timetable';
import { webClass } from '@/lib/web-class';

import { WeekBoard } from './week-board';

// Uma grade: o quadro da semana na web larga e a lista por dia no celular, no app e na impressão. Uma
// tabela de dias por horas não caberia em 375 px. As duas dizem a mesma coisa, e só uma aparece.
export function Week({ blocks, rooms }: { blocks: TimetableBlock[]; rooms: Map<number, Room> }) {
  return (
    <View>
      {process.env.EXPO_OS === 'web' && <WeekBoard blocks={blocks} rooms={rooms} />}
      <View style={webClass('week-list')}>
        <TimetableDays blocks={blocks} rooms={rooms} />
      </View>
    </View>
  );
}

function TimetableDays({ blocks, rooms }: { blocks: TimetableBlock[]; rooms: Map<number, Room> }) {
  const days = [...new Set(blocks.map((block) => block.day))];
  return (
    <View>
      {days.map((day) => (
        <RuledRow
          key={day}
          level={3}
          title={weekdayNames[day][0].toUpperCase() + weekdayNames[day].slice(1)}>
          <View role="list" style={styles.list}>
            {blocks
              .filter((block) => block.day === day)
              .map((block) => {
                const room = block.roomId === null ? undefined : rooms.get(block.roomId);
                return (
                  <ThemedText
                    key={`${block.subjectCode}-${block.sectionCode}-${block.start}`}
                    role="listitem">
                    <ThemedText type="bold">
                      {formatTime(block.start)}–{formatTime(block.end)}
                    </ThemedText>{' '}
                    {block.reserved
                      ? `${block.subjectCode} (horário reservado)`
                      : `${block.subjectCode} ${block.subjectName}, turma ${block.sectionCode}: ${
                          room ? `${room.building} ${room.name}` : 'sala a definir'
                        }`}
                    {block.conflict ? ', choca com outra aula' : ''}
                  </ThemedText>
                );
              })}
          </View>
        </RuledRow>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: Spacing.one,
  },
});
