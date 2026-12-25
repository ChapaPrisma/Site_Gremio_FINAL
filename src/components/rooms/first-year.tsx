import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Chip, ChipGroup } from '@/components/chip';
import { RuledRow } from '@/components/ruled-row';
import { ThemedText } from '@/components/themed-text';
import { MaxTextWidth, Spacing } from '@/constants/theme';
import type { CourseGrade } from '@/lib/rooms';
import { openToPoli, reservedFor } from '@/lib/schedule-builder';
import type { Room, Subject } from '@/lib/timetable';

import { SectionToggle } from './section-toggle';

// No 1º ano a grade já vem pronta da Poli: aqui a pessoa só marca a sua turma em cada obrigatória do
// curso, para ver as salas, e confere que nenhuma ficou de fora.
export function FirstYear({
  course,
  subjects,
  names,
  rooms,
  timetable,
  term,
  onToggle,
}: {
  course: CourseGrade;
  subjects: Map<string, Subject>;
  names: Record<string, string>;
  rooms: Map<number, Room>;
  timetable: string[];
  // O semestre do ano das turmas publicadas: 1 ou 2.
  term: number;
  onToggle: (key: string) => void;
}) {
  const [semester, setSemester] = useState(term);
  const required = course.required.filter((item) => item.semester === semester);
  const sectionInTimetable = (code: string) =>
    timetable.find((key) => key.startsWith(`${code}|`))?.split('|')[1];
  const done = required.filter((item) => sectionInTimetable(item.code)).length;

  return (
    <View style={styles.section}>
      <ChipGroup role="radiogroup" label="Semestre do curso">
        {[1, 2].map((value) => (
          <Chip
            key={value}
            role="radio"
            selected={semester === value}
            onPress={() => setSemester(value)}>
            {`${value}º semestre`}
          </Chip>
        ))}
      </ChipGroup>
      {required.length === 0 ? (
        <ThemedText>A grade deste semestre ainda não chegou do JupiterWeb.</ThemedText>
      ) : (
        <>
          <ThemedText type="heading" aria-live="polite" style={styles.text}>
            {done === required.length
              ? `Pronto: as ${done} obrigatórias do ${semester}º semestre estão na sua grade.`
              : done > 0
                ? `${done} de ${required.length} obrigatórias já estão na sua grade. Marque a turma das outras.`
                : `São ${required.length} obrigatórias no ${semester}º semestre. Marque a sua turma em cada uma.`}
          </ThemedText>
          <View>
            {required.map(({ code }) => {
              const mine = sectionInTimetable(code);
              const open = (subjects.get(code)?.sections ?? []).filter((section) =>
                openToPoli(section.groups, { course: course.id, curriculum: 'dcn' }),
              );
              const own = open.filter((section) => reservedFor(section.groups, course.id, 'dcn'));
              // Já marcada, só ela; sem marca, as que têm vaga para o curso ou, na falta, todas.
              const shown = mine
                ? open.filter((section) => section.code === mine)
                : own.length > 0
                  ? own
                  : open;
              return (
                <RuledRow
                  key={code}
                  level={3}
                  title={`${code} ${subjects.get(code)?.name || names[code] || ''}`}
                  aside={
                    <ThemedText type="small" themeColor="textSecondary">
                      {mine
                        ? `Turma ${mine} na sua grade.`
                        : open.length === 0
                          ? 'Sem turma publicada neste semestre.'
                          : own.length > 0
                            ? 'Turmas com vaga para o seu curso.'
                            : 'Confira o código da sua turma no JupiterWeb.'}
                    </ThemedText>
                  }>
                  {shown.map((section) => (
                    <SectionToggle
                      key={section.code}
                      section={section}
                      rooms={rooms}
                      timetable={timetable}
                      onToggle={onToggle}
                    />
                  ))}
                </RuledRow>
              );
            })}
          </View>
          <ThemedText themeColor="textSecondary" style={styles.text}>
            Se alguma destas obrigatórias não aparece no seu JupiterWeb, procure o Serviço de
            Graduação da Poli.
          </ThemedText>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: Spacing.three,
  },
  text: {
    maxWidth: MaxTextWidth,
  },
});
