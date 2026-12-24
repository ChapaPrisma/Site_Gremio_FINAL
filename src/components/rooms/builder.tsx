import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import { Chip, ChipGroup } from '@/components/chip';
import { IconButton } from '@/components/icon-button';
import { ThemedText } from '@/components/themed-text';
import { MaxTextWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { webClass } from '@/lib/web-class';
import {
  combine,
  openToPoli,
  groupBySchedule,
  incompatiblePairs,
  optionsOf,
  scores,
  sortOrders,
  type BuilderSection,
  type BuilderSubject,
  type SortOrder,
} from '@/lib/schedule-builder';
import {
  isFull,
  searchSubjects,
  timetableBlocks,
  timetableKey,
  type ClassSection,
  type Room,
  type Subject,
} from '@/lib/timetable';

import { SectionInfo, SubjectSearchInput } from './section-info';
import { TimetableDays } from './timetable-days';

// Montador de grade: todas as combinações de turmas sem choque de horário, ordenáveis. A ideia
// vem do MatrUSP (https://github.com/matrusp/matrusp). A lógica está em src/lib/schedule-builder.ts.

const limit = 2000;

// A turma passa pelos filtros "Só turmas com vaga para a Poli" e "Esconder turmas lotadas"?
const passes = (section: ClassSection, onlyPoli: boolean, hideFull: boolean) =>
  (!hideFull || !isFull(section)) && (!onlyPoli || openToPoli(section.groups));

const toBuilder = (section: ClassSection): BuilderSection => ({
  subjectCode: section.subjectCode,
  code: section.code,
  theoryCode: section.theoryCode,
  schedule: section.meetings.map((meeting) => [meeting.day, meeting.start, meeting.end]),
});

export function Builder({
  subjects,
  rooms,
  onUse,
}: {
  subjects: Map<string, Subject>;
  rooms: Map<number, Room>;
  // Leva para a Minha grade as turmas escolhidas destas disciplinas.
  onUse: (subjectCodes: string[], keys: string[]) => void;
}) {
  const theme = useTheme();
  const [query, setQuery] = useState('');
  const [chosen, setChosen] = useState<string[]>([]);
  const [excluded, setExcluded] = useState<string[]>([]);
  const [onlyPoli, setOnlyPoli] = useState(true);
  const [hideFull, setHideFull] = useState(false);
  const [order, setOrder] = useState<SortOrder>('gaps');
  const [current, setCurrent] = useState(0);
  // Turma escolhida entre as que têm o mesmo horário, por disciplina.
  const [alternative, setAlternative] = useState<Record<string, number>>({});
  const [used, setUsed] = useState(false);

  function changed() {
    setCurrent(0);
    setAlternative({});
    setUsed(false);
  }

  const suggestions = searchSubjects(subjects, query, 8).filter(
    (subject) => !chosen.includes(subject.code),
  );
  const scheduled = (code: string) =>
    (subjects.get(code)?.sections ?? []).filter((section) => section.meetings.length > 0);
  const passesFilters = (section: ClassSection) => passes(section, onlyPoli, hideFull);

  // As combinações só são refeitas quando a escolha muda, e não a cada toque na navegação.
  const { list, empty, result, combos } = useMemo(() => {
    const list: BuilderSubject[] = chosen.map((code) => {
      const sections = (subjects.get(code)?.sections ?? []).filter(
        (section) => section.meetings.length > 0,
      );
      const accepted = sections.filter(
        (section) =>
          passes(section, onlyPoli, hideFull) &&
          !excluded.includes(timetableKey(code, section.code)),
      );
      return {
        code,
        options: groupBySchedule(optionsOf(accepted.map(toBuilder), sections.map(toBuilder))),
      };
    });
    const empty = list
      .filter((subject) => subject.options.length === 0)
      .map((subject) => subject.code);
    const result = chosen.length > 0 && empty.length === 0 ? combine(list, limit) : null;
    const combos = (result?.combinations ?? [])
      .map((choice) => ({
        choice,
        scores: scores(
          choice.flatMap((optionIndex, index) => list[index].options[optionIndex].schedule),
        ),
      }))
      .sort((a, b) => sortOrders[order].compare(a.scores, b.scores));
    return { list, empty, result, combos };
  }, [chosen, excluded, hideFull, onlyPoli, order, subjects]);

  // Por que uma disciplina ficou sem turma no montador.
  function emptyReason(code: string) {
    const sections = scheduled(code);
    if (sections.length === 0) return `${code} não tem turma com horário neste semestre`;
    if (!sections.some(passesFilters))
      return `os filtros acima escondem todas as turmas de ${code}`;
    return `você desmarcou todas as turmas de ${code}`;
  }
  const index = Math.min(current, Math.max(0, combos.length - 1));
  const combo = combos[index];

  const keysOf = (choice: number[]) =>
    choice.flatMap((optionIndex, subjectIndex) => {
      const option = list[subjectIndex].options[optionIndex];
      const pick = Math.min(
        alternative[list[subjectIndex].code] ?? 0,
        option.alternatives.length - 1,
      );
      return option.alternatives[pick].keys;
    });

  return (
    <View style={styles.section}>
      <ThemedText style={styles.intro}>
        Escolha as disciplinas que você quer cursar. O montador mostra todas as grades sem choque de
        horário; leve a que preferir para a Minha grade. A matrícula continua no JupiterWeb.
      </ThemedText>

      <SubjectSearchInput label="Acrescentar disciplina" value={query} onChange={setQuery} />
      {suggestions.length > 0 && (
        <View style={styles.chips}>
          {suggestions.map((subject) => (
            <Chip
              key={subject.code}
              role="button"
              onPress={() => {
                setChosen([...chosen, subject.code]);
                setQuery('');
                changed();
              }}>
              {subject.code} {subject.name}
            </Chip>
          ))}
        </View>
      )}

      {chosen.length === 0 ? (
        <ThemedText themeColor="textSecondary">Nenhuma disciplina ainda.</ThemedText>
      ) : (
        <>
          <View style={styles.chips}>
            <Chip
              role="checkbox"
              selected={onlyPoli}
              onPress={() => {
                setOnlyPoli(!onlyPoli);
                changed();
              }}>
              Só turmas com vaga para a Poli
            </Chip>
            <Chip
              role="checkbox"
              selected={hideFull}
              onPress={() => {
                setHideFull(!hideFull);
                changed();
              }}>
              Esconder turmas lotadas
            </Chip>
          </View>

          <View style={styles.result} aria-live="polite">
            {empty.length > 0 && (
              <ThemedText>
                Nenhuma grade ainda: {empty.map(emptyReason).join('; ')}. Tire a disciplina,
                desmarque os filtros ou marque ao menos uma turma.
              </ThemedText>
            )}
            {result && combos.length === 0 && <NoCombination list={list} />}
            {combo && (
              <>
                <ThemedText type="heading">
                  {combos.length}
                  {result?.truncated ? '+' : ''} {combos.length === 1 ? 'grade' : 'grades'} sem
                  choque de horário
                  {result?.truncated ? '. São muitas: desmarque turmas para ver menos.' : ''}
                </ThemedText>
                <ChipGroup role="radiogroup" label="Ordenar as grades">
                  {(Object.keys(sortOrders) as SortOrder[]).map((key) => (
                    <Chip
                      key={key}
                      role="radio"
                      selected={order === key}
                      onPress={() => {
                        setOrder(key);
                        setCurrent(0);
                      }}>
                      {sortOrders[key].label}
                    </Chip>
                  ))}
                </ChipGroup>
                <View style={styles.nav}>
                  <IconButton
                    name="previous"
                    label="Grade anterior"
                    onPress={() => {
                      setCurrent((index - 1 + combos.length) % combos.length);
                      setUsed(false);
                    }}
                  />
                  <ThemedText type="bold" style={styles.count}>
                    {index + 1} de {combos.length}
                  </ThemedText>
                  <IconButton
                    name="next"
                    label="Próxima grade"
                    onPress={() => {
                      setCurrent((index + 1) % combos.length);
                      setUsed(false);
                    }}
                  />
                </View>
                <ThemedText>{summary(combo.scores)}</ThemedText>
                {combo.choice.map((optionIndex, subjectIndex) => {
                  const option = list[subjectIndex].options[optionIndex];
                  if (option.alternatives.length < 2) return null;
                  const code = list[subjectIndex].code;
                  const pick = Math.min(alternative[code] ?? 0, option.alternatives.length - 1);
                  return (
                    <View
                      key={code}
                      style={styles.chips}
                      role="radiogroup"
                      aria-label={`Turma de ${code}`}>
                      <ThemedText>{code}, turmas no mesmo horário:</ThemedText>
                      {option.alternatives.map((alt, altIndex) => (
                        <Chip
                          key={alt.keys.join()}
                          role="radio"
                          selected={pick === altIndex}
                          onPress={() => {
                            setAlternative({ ...alternative, [code]: altIndex });
                            setUsed(false);
                          }}>
                          {alt.sections.map((section) => section.code).join(' + ')}
                        </Chip>
                      ))}
                    </View>
                  );
                })}
                <TimetableDays
                  blocks={timetableBlocks(keysOf(combo.choice), subjects).blocks}
                  rooms={rooms}
                />
                <View style={styles.nav}>
                  <Button
                    onPress={() => {
                      onUse(chosen, keysOf(combo.choice));
                      setUsed(true);
                    }}>
                    Usar esta grade
                  </Button>
                  {used && (
                    <ThemedText type="bold" aria-live="polite">
                      Está na Minha grade.
                    </ThemedText>
                  )}
                </View>
              </>
            )}
          </View>
          <ThemedText type="subtitle" role="heading" aria-level={2}>
            Turmas de cada disciplina
          </ThemedText>
          {chosen.map((code) => {
            const subject = subjects.get(code);
            const withSchedule = scheduled(code);
            const sections = withSchedule.filter(passesFilters);
            return (
              <View key={code} style={styles.subject}>
                <View style={styles.subjectHead}>
                  <ThemedText type="heading" role="heading" aria-level={3} style={styles.grow}>
                    {code} {subject?.name}
                  </ThemedText>
                  <Chip
                    role="button"
                    label={`Tirar ${code} do montador`}
                    onPress={() => {
                      setChosen(chosen.filter((item) => item !== code));
                      changed();
                    }}>
                    Tirar
                  </Chip>
                </View>
                {sections.length === 0 ? (
                  <ThemedText themeColor="textSecondary">
                    {withSchedule.length > 0
                      ? 'Os filtros acima escondem todas as turmas desta disciplina (vagas reservadas a outras unidades ou turmas lotadas). Desmarque-os para ver todas.'
                      : subject?.sections.length
                        ? 'As turmas desta disciplina ainda não têm horário publicado.'
                        : 'Sem turma neste semestre.'}
                  </ThemedText>
                ) : (
                  <>
                    <ThemedText themeColor="textSecondary">
                      Desmarque as turmas que você não quer.
                    </ThemedText>
                    <View style={styles.options}>
                      {sections.map((section) => {
                        const key = timetableKey(code, section.code);
                        const accepted = !excluded.includes(key);
                        return (
                          <Pressable
                            key={section.code}
                            role="checkbox"
                            aria-checked={accepted}
                            onPress={() => {
                              setExcluded(
                                accepted
                                  ? [...excluded, key]
                                  : excluded.filter((item) => item !== key),
                              );
                              changed();
                            }}
                            style={[
                              styles.option,
                              { borderColor: accepted ? theme.border : theme.backgroundSelected },
                              webClass('chip'),
                            ]}>
                            <SectionInfo section={section} rooms={rooms} />
                            <ThemedText
                              type="smallBold"
                              themeColor={accepted ? 'link' : 'textSecondary'}>
                              {accepted ? 'Entra no montador' : 'Fora do montador'}
                            </ThemedText>
                          </Pressable>
                        );
                      })}
                    </View>
                  </>
                )}
              </View>
            );
          })}
        </>
      )}
    </View>
  );
}

// "3 dias com aula, 1h40 de janelas na semana."
function summary(value: { days: number; gaps: number }) {
  const hours = Math.floor(value.gaps / 60);
  const minutes = Math.round(value.gaps % 60);
  const gaps = value.gaps
    ? `${hours ? `${hours} h` : ''}${hours && minutes ? ' e ' : ''}${minutes ? `${minutes} min` : ''} de janelas`
    : 'sem janelas';
  return `${value.days} ${value.days === 1 ? 'dia' : 'dias'} com aula, ${gaps} na semana.`;
}

// Quando nada cabe: os pares que nunca cabem juntos e quantas grades sobram sem cada disciplina.
function NoCombination({ list }: { list: BuilderSubject[] }) {
  const pairs = incompatiblePairs(list);
  const without = list
    .map((subject) => ({
      code: subject.code,
      count: combine(
        list.filter((other) => other !== subject),
        limit,
      ).combinations.length,
    }))
    .filter((item) => item.count > 0)
    .sort((a, b) => b.count - a.count)
    .slice(0, 3);
  return (
    <ThemedText>
      Não existe grade sem choque de horário com todas estas disciplinas e turmas.
      {pairs.length > 0 &&
        ` Não cabem juntas de jeito nenhum: ${pairs.map(([a, b]) => `${a} e ${b}`).join('; ')}.`}
      {without.length > 0 &&
        ` Tirando uma disciplina: ${without.map((item) => `sem ${item.code}, ${item.count}${item.count >= limit ? '+' : ''} ${item.count === 1 ? 'grade' : 'grades'}`).join('; ')}.`}
    </ThemedText>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: Spacing.three,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: Spacing.two,
  },
  subject: {
    gap: Spacing.two,
  },
  subjectHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  grow: {
    flex: 1,
  },
  options: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  option: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 280,
    borderWidth: 2,
    padding: Spacing.three,
    gap: Spacing.one,
  },
  intro: {
    maxWidth: MaxTextWidth,
  },
  count: {
    fontVariant: ['tabular-nums'],
  },
  result: {
    gap: Spacing.three,
  },
  nav: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
});
