import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import { Chip, ChipGroup } from '@/components/chip';
import { TextField } from '@/components/text-field';
import { ThemedText } from '@/components/themed-text';
import { MaxTextWidth, Spacing } from '@/constants/theme';
import { formatTime, parseTime, weekdayNames, weekdayShort } from '@/lib/timetable';

export type ReservedTime = { name: string; day: number; start: number; end: number };

// Horário que o montador não pode ocupar: optativa de outra unidade, estágio, trabalho. Vale só
// enquanto a tela está aberta, e não vai para a Minha grade.
export function ReservedTimes({
  times,
  onChange,
}: {
  times: ReservedTime[];
  onChange: (times: ReservedTime[]) => void;
}) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [day, setDay] = useState(0);
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [error, setError] = useState<string | null>(null);

  function add() {
    const from = parseTime(start);
    const to = parseTime(end);
    if (from === null || to === null || to <= from) {
      setError('Escreva o começo e o fim, como 14:00 e 15:40.');
      return;
    }
    setError(null);
    onChange([...times, { name: name.trim() || 'Horário reservado', day, start: from, end: to }]);
    setName('');
    setStart('');
    setEnd('');
    setOpen(false);
  }

  return (
    <View style={styles.section}>
      {times.length > 0 && (
        <View style={styles.chips}>
          {times.map((time, index) => (
            <Chip
              key={index}
              role="button"
              label={`Tirar ${time.name}`}
              onPress={() => onChange(times.filter((_, other) => other !== index))}>
              {`${time.name}, ${weekdayShort[time.day]} ${formatTime(time.start)}–${formatTime(time.end)} (tirar)`}
            </Chip>
          ))}
        </View>
      )}
      {!open ? (
        <View style={styles.chips}>
          <Chip role="button" onPress={() => setOpen(true)}>
            Reservar um horário
          </Chip>
          <ThemedText type="small" themeColor="textSecondary" style={styles.hint}>
            Para estágio, trabalho ou uma optativa que não está na lista.
          </ThemedText>
        </View>
      ) : (
        <View style={styles.form}>
          <TextField label="O que é" value={name} onChangeText={setName} maxLength={40} />
          <ChipGroup role="radiogroup" label="Dia da semana">
            {weekdayNames.slice(0, 6).map((label, value) => (
              <Chip key={label} role="radio" selected={day === value} onPress={() => setDay(value)}>
                {label}
              </Chip>
            ))}
          </ChipGroup>
          <View style={styles.times}>
            <View style={styles.time}>
              <TextField label="Das" value={start} onChangeText={setStart} placeholder="14:00" />
            </View>
            <View style={styles.time}>
              <TextField label="Às" value={end} onChangeText={setEnd} placeholder="15:40" />
            </View>
          </View>
          {error && (
            <ThemedText type="smallBold" themeColor="danger" role="alert">
              {error}
            </ThemedText>
          )}
          <View style={styles.chips}>
            <Button onPress={add}>Reservar</Button>
            <Chip role="button" onPress={() => setOpen(false)}>
              Cancelar
            </Chip>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: Spacing.two,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: Spacing.two,
  },
  hint: {
    flexShrink: 1,
    maxWidth: MaxTextWidth,
  },
  form: {
    gap: Spacing.three,
    maxWidth: 560,
  },
  times: {
    flexDirection: 'row',
    gap: Spacing.three,
  },
  time: {
    flex: 1,
  },
});
