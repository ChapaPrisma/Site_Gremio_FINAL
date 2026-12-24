import { StyleSheet, View } from 'react-native';

import { TextField } from '@/components/text-field';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import {
  isFull,
  meetingLabel,
  sectionKindLabel,
  seatsLabel,
  type ClassSection,
  type Room,
} from '@/lib/timetable';

// Uma turma: código, tipo, cada aula com a sala e as vagas.
export function SectionInfo({
  section,
  rooms,
}: {
  section: ClassSection;
  rooms: Map<number, Room>;
}) {
  const kind = sectionKindLabel(section);
  const seats = seatsLabel(section);
  return (
    <View style={styles.section}>
      <ThemedText type="bold">
        Turma {section.code}
        {kind ? ` · ${kind}` : ''}
      </ThemedText>
      {section.meetings.length === 0 ? (
        <ThemedText type="small" themeColor="textSecondary">
          Sem horário publicado.
        </ThemedText>
      ) : (
        section.meetings.map((meeting) => (
          <ThemedText key={`${meeting.day}-${meeting.start}`}>
            {meetingLabel(meeting, rooms)}
          </ThemedText>
        ))
      )}
      {seats !== '' && (
        <ThemedText type="small" themeColor="textSecondary">
          {seats}
          {isFull(section) ? ' (lotada)' : ''}
        </ThemedText>
      )}
    </View>
  );
}

// Campo de busca de disciplina, com o rótulo visível.
export function SubjectSearchInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (text: string) => void;
}) {
  return (
    <TextField
      label={label}
      value={value}
      onChangeText={onChange}
      placeholder="Código ou nome, como PCS3110 ou cálculo"
      autoCapitalize="none"
      autoCorrect={false}
    />
  );
}

const styles = StyleSheet.create({
  section: {
    gap: Spacing.half,
  },
});
