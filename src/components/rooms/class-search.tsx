import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { RuledRow } from '@/components/ruled-row';
import { ThemedText } from '@/components/themed-text';
import { MaxTextWidth, Spacing } from '@/constants/theme';
import { searchSubjects, type Room, type Subject } from '@/lib/timetable';

import { SubjectSearchInput } from './section-info';
import { SectionToggle } from './section-toggle';

const maxResults = 12;

// "Onde é a minha aula?": busca a disciplina e mostra as turmas, com horário e sala.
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
      <ThemedText style={styles.intro}>
        A sua grade oficial, com as turmas em que você está matriculado, fica no JupiterWeb. Procure
        aqui cada disciplina e a sua turma para ver a sala de cada aula.
      </ThemedText>
      <SubjectSearchInput label="Disciplina" value={query} onChange={setQuery} />
      <ThemedText themeColor="textSecondary" aria-live="polite">
        {query.trim().length < 2
          ? `${subjects.size} disciplinas com turma neste semestre.`
          : found.length === 0
            ? 'Nenhuma disciplina encontrada. Confira o código ou tente uma palavra do nome.'
            : found.length === maxResults
              ? `Mostrando as ${maxResults} primeiras. Escreva mais para ver outras.`
              : `${found.length} ${found.length === 1 ? 'disciplina encontrada' : 'disciplinas encontradas'}.`}
      </ThemedText>
      {found.map((subject) => (
        <RuledRow key={subject.code} level={3} title={`${subject.code} ${subject.name}`}>
          {subject.sections.map((section) => (
            <SectionToggle
              key={section.code}
              section={section}
              rooms={rooms}
              timetable={timetable}
              onToggle={onToggle}
            />
          ))}
        </RuledRow>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: Spacing.three,
  },
  intro: {
    maxWidth: MaxTextWidth,
  },
});
