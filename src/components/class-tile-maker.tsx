import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { classTile, courseEmblem } from '@/art/class-tiles';
import { Fonts, Spacing } from '@/constants/theme';
import { canSaveImage, saveTileImage } from '@/lib/class-tile-image';
import { courses, firstYear, lastYear, parseYear, readTile } from '@/lib/class-tiles';
import { webClass } from '@/lib/web-class';

import { Art } from './art';
import { Button } from './button';
import { Chip, ChipGroup } from './chip';
import { IconButton } from './icon-button';
import { TextField } from './text-field';
import { ThemedText } from './themed-text';

// Escolha a engenharia pelo emblema e o ano, e o azulejo da turma se monta por cima do anterior. Com
// "wall", mostra embaixo uma parede: os anos em volta, ou a Poli inteira no mesmo ano.
export function ClassTileMaker({ wall = false }: { wall?: boolean }) {
  const [course, setCourse] = useState(0);
  const [text, setText] = useState(String(startYear));
  // Enquanto o ano digitado não vale, o último azulejo fica apagado e não dá para baixar.
  const [year, setYear] = useState(startYear);
  const valid = parseYear(text) !== null;
  const tile = useMemo(() => classTile(course, year), [course, year]);
  const title = `${courses[course].name} ${year}`;
  // O azulejo de antes fica embaixo enquanto o novo se monta.
  const [shown, setShown] = useState({ tile, before: tile });
  if (shown.tile !== tile) setShown({ tile, before: shown.tile });
  const [wallOf, setWallOf] = useState<'years' | 'courses'>('years');

  function type(value: string) {
    setText(value);
    const next = parseYear(value);
    if (next) setYear(next);
  }
  const move = (by: number) => type(String(Math.min(lastYear(), Math.max(firstYear, year + by))));

  // Vinte e quatro anos em volta do escolhido, sem passar das pontas.
  const from = Math.max(firstYear, Math.min(year - 11, lastYear() - 23));
  const neighbors: { course: number; year: number; label: string }[] =
    wallOf === 'years'
      ? Array.from({ length: 24 }, (_, index) => ({
          course,
          year: from + index,
          label: String(from + index),
        }))
      : courses.map(({ name }, index) => ({ course: index, year, label: name }));

  return (
    <>
      <View style={styles.root}>
        <View style={[styles.frame, webClass('class-frame', 'live')]}>
          <Art svg={shown.before} style={[styles.tile, styles.before]} />
          {/* A chave recomeça a montagem das peças a cada escolha (src/areas.css). */}
          <Art
            key={title}
            svg={tile}
            label={`Azulejo da turma de ${title}`}
            style={[styles.tile, !valid && styles.invalid, webClass('class-tile')]}
          />
        </View>
        <View style={[styles.controls, webClass('class-controls')]}>
          <ThemedText style={styles.name} themeColor="heading" aria-live="polite">
            {valid ? title : courses[course].name}
          </ThemedText>
          <View
            role="radiogroup"
            aria-label="Engenharia"
            style={[styles.emblems, webClass('class-emblems')]}>
            {courses.map(({ name }, index) => (
              <Pressable
                key={name}
                role="radio"
                aria-label={name}
                aria-checked={index === course}
                onPress={() => setCourse(index)}
                style={[styles.emblem, webClass('class-emblem')]}>
                <Art svg={emblems[index]} style={styles.emblemArt} />
              </Pressable>
            ))}
          </View>
          <View style={[styles.year, webClass('class-more')]}>
            <View style={styles.field}>
              <TextField
                label="Ano de formatura"
                value={text}
                onChangeText={type}
                inputMode="numeric"
                maxLength={4}
                error={valid ? undefined : `De ${firstYear} a ${lastYear()}.`}
              />
            </View>
            <View style={styles.arrows}>
              <IconButton name="minus" label="Um ano antes" onPress={() => move(-1)} />
              <IconButton name="plus" label="Um ano depois" onPress={() => move(1)} />
            </View>
          </View>
          {valid && (
            <ThemedText style={webClass('class-more')}>{readTile(course, year)}</ThemedText>
          )}
          {canSaveImage && (
            <View style={[styles.save, webClass('class-more')]}>
              <Button
                disabled={!valid}
                onPress={() =>
                  saveTileImage(tile, title, 'Azulejo de turma do Grêmio Politécnico')
                }>
                Baixar o azulejo
              </Button>
            </View>
          )}
        </View>
      </View>
      {wall && (
        <View style={styles.wall}>
          <ThemedText type="heading" role="heading" aria-level={3}>
            {wallOf === 'years'
              ? `As turmas de ${courses[course].name}, de ${from} a ${from + 23}`
              : `A Poli inteira em ${year}`}
          </ThemedText>
          <ChipGroup role="radiogroup" label="O que a parede mostra">
            <Chip role="radio" selected={wallOf === 'years'} onPress={() => setWallOf('years')}>
              Os anos em volta
            </Chip>
            <Chip role="radio" selected={wallOf === 'courses'} onPress={() => setWallOf('courses')}>
              Todas as engenharias
            </Chip>
          </ChipGroup>
          <View style={[styles.years, webClass('class-wall')]}>
            {neighbors.map((item) => {
              const chosen = item.course === course && item.year === year;
              return (
                <Pressable
                  key={item.label}
                  role="button"
                  aria-label={`${courses[item.course].name} ${item.year}`}
                  aria-pressed={chosen}
                  onPress={() => {
                    setCourse(item.course);
                    type(String(item.year));
                  }}
                  style={[
                    styles.neighbor,
                    webClass('class-neighbor', wallOf === 'courses' && 'class-neighbor-wide'),
                  ]}>
                  <Art svg={classTile(item.course, item.year)} style={styles.tile} />
                  <ThemedText type={chosen ? 'smallBold' : 'small'} style={styles.label}>
                    {item.label}
                  </ThemedText>
                </Pressable>
              );
            })}
          </View>
        </View>
      )}
    </>
  );
}

const startYear = 2007;
const emblems = courses.map((_, index) => courseEmblem(index));

const styles = StyleSheet.create({
  wall: {
    gap: Spacing.three,
    marginTop: Spacing.four,
  },
  years: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  neighbor: {
    width: '16.666%',
    padding: 3,
  },
  label: {
    textAlign: 'center',
    paddingVertical: Spacing.one,
  },
  root: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    columnGap: 56,
    rowGap: 28,
  },
  frame: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 300,
    maxWidth: 520,
  },
  tile: {
    width: '100%',
    aspectRatio: 1,
  },
  before: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  invalid: {
    opacity: 0.15,
  },
  // Seis por fileira, e as onze cabem em duas.
  emblems: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    maxWidth: 420,
  },
  emblem: {
    width: '16.666%',
    padding: 4,
  },
  emblemArt: {
    width: '100%',
    aspectRatio: 1,
  },
  save: {
    alignItems: 'flex-start',
  },
  controls: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 320,
    minWidth: 0,
    gap: Spacing.four,
  },
  name: {
    fontFamily: Fonts.heading,
    fontSize: 38,
    lineHeight: 40,
    letterSpacing: -1.1,
  },
  year: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: Spacing.two,
  },
  field: {
    width: 170,
  },
  arrows: {
    flexDirection: 'row',
    gap: Spacing.two,
    paddingBottom: Spacing.half,
  },
});
