import { StyleSheet, View } from 'react-native';

import { Chip } from '@/components/chip';
import { Spacing } from '@/constants/theme';
import { timetableKey, type ClassSection, type Room } from '@/lib/timetable';

import { SectionInfo } from './section-info';

// Uma turma com o botão que a põe na Minha grade ou tira de lá.
export function SectionToggle({
  section,
  rooms,
  timetable,
  onToggle,
}: {
  section: ClassSection;
  rooms: Map<number, Room>;
  timetable: string[];
  onToggle: (key: string) => void;
}) {
  const key = timetableKey(section.subjectCode, section.code);
  const selected = timetable.includes(key);
  return (
    <View style={styles.item}>
      <SectionInfo section={section} rooms={rooms} />
      <View style={styles.actions}>
        <Chip
          role="checkbox"
          selected={selected}
          label={`Turma ${section.code} de ${section.subjectCode} na minha grade`}
          onPress={() => onToggle(key)}>
          {selected ? 'Na minha grade' : 'Pôr na minha grade'}
        </Chip>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  item: {
    gap: Spacing.two,
  },
  actions: {
    flexDirection: 'row',
  },
});
