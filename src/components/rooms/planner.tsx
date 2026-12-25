import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Chip, ChipGroup } from '@/components/chip';
import { TextLink } from '@/components/text-link';
import { ThemedText } from '@/components/themed-text';
import { MaxTextWidth, Spacing } from '@/constants/theme';
import { readStudent, saveStudent, type RoomsData } from '@/lib/rooms';
import type { Student } from '@/lib/schedule-builder';
import type { Room, Subject } from '@/lib/timetable';

import { Builder } from './builder';
import { FirstYear } from './first-year';

const jupiterUrl = 'https://uspdigital.usp.br/jupiterweb/';

// "Monte a sua grade": o caminho depende de em que ponto do curso a pessoa está. O curso escolhido
// vale para os dois e fica só no aparelho.
export function Planner({
  data,
  subjects,
  rooms,
  timetable,
  term,
  onToggle,
  onUse,
}: {
  data: RoomsData;
  subjects: Map<string, Subject>;
  rooms: Map<number, Room>;
  timetable: string[];
  term: number;
  onToggle: (key: string) => void;
  onUse: (subjectCodes: string[], keys: string[]) => void;
}) {
  const [stage, setStage] = useState<'first' | 'later'>('first');
  const [student, setStudent] = useState<Student>({});
  useEffect(() => {
    readStudent().then(setStudent);
  }, []);
  const course = data.courses.find((item) => item.id === student.course) ?? null;

  function update(change: Student) {
    const next = { ...student, ...change };
    setStudent(next);
    saveStudent(next);
  }

  return (
    <View style={styles.section}>
      <ChipGroup role="tablist" label="Em que ponto do curso você está">
        <Chip role="tab" selected={stage === 'first'} onPress={() => setStage('first')}>
          Estou no 1º ano
        </Chip>
        <Chip role="tab" selected={stage === 'later'} onPress={() => setStage('later')}>
          Do 3º semestre em diante
        </Chip>
      </ChipGroup>
      <ThemedText style={styles.text}>
        {stage === 'first' ? (
          <>
            No primeiro ano, a grade já vem pronta: a Poli matricula você nas turmas das
            obrigatórias, e elas aparecem no seu <TextLink href={jupiterUrl}>JupiterWeb</TextLink>.
            Escolha o curso e marque a sua turma em cada matéria para ver as salas.
          </>
        ) : (
          <>
            Do terceiro semestre em diante, você escolhe as turmas. O montador mostra todas as
            grades sem choque de horário; leve a que preferir para a Minha grade. A matrícula
            continua no <TextLink href={jupiterUrl}>JupiterWeb</TextLink>.
          </>
        )}
      </ThemedText>
      {data.courses.length > 0 && (
        <ChipGroup role="radiogroup" label="Curso">
          {data.courses.map((item) => (
            <Chip
              key={item.id}
              role="radio"
              selected={item.id === course?.id}
              onPress={() => update({ course: item.id })}>
              {item.name}
            </Chip>
          ))}
        </ChipGroup>
      )}
      {stage === 'first' && course && (
        <FirstYear
          key={course.id}
          course={course}
          subjects={subjects}
          names={data.disciplineNames}
          rooms={rooms}
          timetable={timetable}
          term={term}
          onToggle={onToggle}
        />
      )}
      {stage === 'later' && (
        <Builder
          key={course?.id}
          course={course}
          curriculum={student.curriculum ?? null}
          onCurriculum={(curriculum) => update({ curriculum })}
          subjects={subjects}
          rooms={rooms}
          onUse={onUse}
        />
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
