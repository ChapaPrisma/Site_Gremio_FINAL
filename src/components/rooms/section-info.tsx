import { StyleSheet, TextInput, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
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
      <ThemedText type="smallBold">
        Turma {section.code}
        {kind ? ` · ${kind}` : ''}
      </ThemedText>
      {section.meetings.length === 0 ? (
        <ThemedText type="small" themeColor="textSecondary">
          Sem horário publicado.
        </ThemedText>
      ) : (
        section.meetings.map((meeting) => (
          <ThemedText key={`${meeting.day}-${meeting.start}`} type="small">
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
  const theme = useTheme();
  return (
    <View style={styles.field}>
      <ThemedText type="smallBold">{label}</ThemedText>
      <TextInput
        value={value}
        onChangeText={onChange}
        aria-label={label}
        placeholder="Código ou nome, como PCS3110 ou cálculo"
        placeholderTextColor={theme.textSecondary}
        autoCapitalize="none"
        autoCorrect={false}
        style={[
          styles.input,
          {
            color: theme.text,
            borderColor: theme.backgroundSelected,
            backgroundColor: theme.background,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: Spacing.half,
  },
  field: {
    gap: Spacing.one,
  },
  input: {
    borderWidth: 1,
    borderRadius: Spacing.two,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
    fontSize: 16,
  },
});
