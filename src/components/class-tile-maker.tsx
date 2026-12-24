import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { classTile } from '@/art/tiles';
import { Fonts, Spacing } from '@/constants/theme';
import { canSaveImage, saveTileImage } from '@/lib/class-tile-image';
import { courses, firstYear, lastYear, parseYear } from '@/lib/class-tiles';
import { webClass } from '@/lib/web-class';

import { Art } from './art';
import { Button } from './button';
import { Chip, ChipGroup } from './chip';
import { IconButton } from './icon-button';
import { TextField } from './text-field';
import { ThemedText } from './themed-text';

// Escolha o curso e o ano, e o azulejo da turma se monta. O mesmo par dá sempre o mesmo desenho. Com
// "wall", mostra embaixo as turmas vizinhas do mesmo curso.
export function ClassTileMaker({ wall = false }: { wall?: boolean }) {
  const [course, setCourse] = useState(0);
  const [text, setText] = useState(String(startYear));
  // Enquanto o ano digitado não vale, o último azulejo fica apagado e não dá para baixar.
  const [year, setYear] = useState(startYear);
  const valid = parseYear(text) !== null;
  const tile = useMemo(() => classTile(course, year), [course, year]);
  const title = `${courses[course]} ${year}`;

  function type(value: string) {
    setText(value);
    const next = parseYear(value);
    if (next) setYear(next);
  }
  const move = (by: number) => type(String(Math.min(lastYear(), Math.max(firstYear, year + by))));

  // Vinte e quatro anos em volta do escolhido, sem passar das pontas.
  const from = Math.max(firstYear, Math.min(year - 11, lastYear() - 23));
  const neighbors = wall ? Array.from({ length: 24 }, (_, index) => from + index) : [];

  return (
    <>
      <View style={styles.root}>
        <View style={[styles.frame, webClass('class-frame')]}>
          {/* A chave recomeça a virada das peças a cada escolha (src/areas.css). */}
          <Art
            key={title}
            svg={tile}
            label={`Azulejo da turma de ${title}`}
            style={[styles.tile, !valid && styles.invalid, webClass('class-tile')]}
          />
        </View>
        <View style={[styles.controls, webClass('class-controls')]}>
          <ThemedText style={styles.name} themeColor="heading" aria-live="polite">
            {valid ? title : courses[course]}
          </ThemedText>
          <View style={styles.year}>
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
          <ChipGroup role="radiogroup" label="Curso">
            {courses.map((name, index) => (
              <Chip
                key={name}
                role="radio"
                selected={index === course}
                onPress={() => setCourse(index)}>
                {name}
              </Chip>
            ))}
          </ChipGroup>
          {canSaveImage && (
            <Button
              disabled={!valid}
              onPress={() => saveTileImage(tile, title, 'Azulejo de turma do Grêmio Politécnico')}>
              Baixar o azulejo
            </Button>
          )}
        </View>
      </View>
      {wall && (
        <View style={styles.wall}>
          <ThemedText type="heading" role="heading" aria-level={3}>
            As turmas de {courses[course]}, de {from} a {from + 23}
          </ThemedText>
          <View style={[styles.years, webClass('class-wall')]}>
            {neighbors.map((item) => (
              <Pressable
                key={item}
                role="button"
                aria-label={`${courses[course]} ${item}`}
                aria-pressed={item === year}
                onPress={() => type(String(item))}
                style={[styles.neighbor, webClass('class-neighbor')]}>
                <Art svg={classTile(course, item)} style={styles.tile} />
                <ThemedText type={item === year ? 'smallBold' : 'small'} style={styles.label}>
                  {item}
                </ThemedText>
              </Pressable>
            ))}
          </View>
        </View>
      )}
    </>
  );
}

const startYear = 2007;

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
  invalid: {
    opacity: 0.15,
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
