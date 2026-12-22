import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Chip } from '@/components/chip';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { searchSubjects, timetableKey, type Room, type Subject } from '@/lib/timetable';

import { SectionInfo, SubjectSearchInput } from './section-info';

const maxResults = 12;

// "Onde é a minha aula": busca a disciplina e mostra as turmas, com horário e sala.
export function ClassSearch({
  subjects,
  rooms,
  timetable,
  onToggle,
}: {
  subjects: Map<string, Subject>;
  rooms: Map<number, Room>;
  timetable: string[];
  onToggle: (key: string) => void;
}) {
  const [query, setQuery] = useState('');
  const found = searchSubjects(subjects, query, maxResults);

  return (
    <View style={styles.section}>
      <ThemedText>
        A sua grade oficial, com as turmas em que você está matriculado, fica no JupiterWeb. Procure
        aqui cada disciplina e a sua turma para ver a sala de cada aula.
      </ThemedText>
      <SubjectSearchInput label="Disciplina" value={query} onChange={setQuery} />
      <ThemedText type="small" themeColor="textSecondary" aria-live="polite">
        {query.trim().length < 2
          ? `${subjects.size} disciplinas com turma neste semestre.`
          : found.length === 0
            ? 'Nenhuma disciplina encontrada. Confira o código ou tente uma palavra do nome.'
            : found.length === maxResults
              ? `Mostrando as ${maxResults} primeiras. Escreva mais para ver outras.`
              : `${found.length} ${found.length === 1 ? 'disciplina encontrada' : 'disciplinas encontradas'}.`}
      </ThemedText>
      {found.map((subject) => (
        <View key={subject.code} style={styles.subject}>
          <ThemedText type="smallBold" role="heading" aria-level={2}>
            {subject.code} {subject.name}
          </ThemedText>
          {subject.sections.map((section) => {
            const key = timetableKey(subject.code, section.code);
            const inTimetable = timetable.includes(key);
            return (
              <View key={section.code} style={styles.item}>
                <SectionInfo section={section} rooms={rooms} />
                <View style={styles.actions}>
                  <Chip
                    role="checkbox"
                    selected={inTimetable}
                    label={`Turma ${section.code} de ${subject.code} na minha grade`}
                    onPress={() => onToggle(key)}>
                    {inTimetable ? 'Na minha grade' : 'Pôr na minha grade'}
                  </Chip>
                </View>
              </View>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: Spacing.three,
  },
  subject: {
    gap: Spacing.three,
  },
  item: {
    gap: Spacing.two,
  },
  actions: {
    flexDirection: 'row',
  },
});
