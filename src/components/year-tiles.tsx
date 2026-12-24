import { useMemo, useRef, type ComponentRef } from 'react';
import { StyleSheet, View, type GestureResponderEvent } from 'react-native';

import { trackTile } from '@/art/tiles';
import { useTheme } from '@/hooks/use-theme';
import { addDays, monthLabel, weekdayOf, type CalendarEvent } from '@/lib/calendar';
import { webClass } from '@/lib/web-class';

import { Art } from './art';
import { ThemedText } from './themed-text';

type Marked = { event: CalendarEvent; day: number };

// O ano inteiro num painel: uma linha por mês, um quadrado por dia e um azulejo em cada dia que tem
// data. Tocar (ou arrastar o dedo) escolhe a data mais próxima. É um atalho visual da lista de
// baixo, que tem tudo escrito: por isso o leitor de tela e o teclado passam direto por ele.
export function YearTiles({
  year,
  events,
  tracks,
  selected,
  onSelect,
}: {
  year: number;
  events: CalendarEvent[];
  tracks: string[];
  selected?: CalendarEvent;
  onSelect: (event: CalendarEvent) => void;
}) {
  const theme = useTheme();
  const grid = useRef<ComponentRef<typeof View>>(null);
  const marks = useMemo(() => marksByDay(events), [events]);

  function pick(event: GestureResponderEvent) {
    const { pageX, pageY } = event.nativeEvent;
    grid.current?.measure((_x, _y, width, height, left, top) => {
      const month = Math.floor(((pageY - top) / height) * 12);
      const day = ((pageX - left) / width) * 31 + 0.5;
      const nearest = [...marks]
        .filter(([date]) => date.startsWith(`${year}-${pad(month + 1)}-`))
        .map(([date, mark]) => ({ mark, distance: Math.abs(Number(date.slice(8)) - day) }))
        .sort((a, b) => a.distance - b.distance)[0];
      if (nearest && nearest.mark.event.id !== selected?.id) onSelect(nearest.mark.event);
    });
  }

  return (
    <View aria-hidden style={styles.root}>
      <View style={styles.names}>
        {months.map((month) => {
          const name = monthLabel(`${year}-${pad(month)}`).split(' ')[0];
          return (
            <View key={month} style={styles.nameCell}>
              <ThemedText type="smallBold" style={webClass('year-long')}>
                {name}
              </ThemedText>
              <ThemedText type="smallBold" style={[styles.shortName, webClass('year-short')]}>
                {name.slice(0, 3)}
              </ThemedText>
            </View>
          );
        })}
      </View>
      <View
        ref={grid}
        style={[styles.grid, webClass('year-grid')]}
        onStartShouldSetResponder={() => true}
        onResponderGrant={pick}
        onResponderMove={pick}>
        {months.map((month) => (
          <View key={month} style={styles.row} pointerEvents="none">
            {days.map((day) => {
              const date = `${year}-${pad(month)}-${pad(day)}`;
              const mark = marks.get(date);
              if (mark) {
                const on = mark.event.id === selected?.id;
                return (
                  <View key={day} style={styles.cell}>
                    <Art
                      svg={trackTile(tracks.indexOf(mark.event.track), mark.day)}
                      style={StyleSheet.absoluteFill}
                    />
                    {on && <View style={[styles.on, { borderColor: theme.text }]} />}
                  </View>
                );
              }
              const exists = date.slice(8) <= lastDay(year, month);
              const weekend = exists && weekdayOf(date) % 6 === 0;
              return (
                <View
                  key={day}
                  style={[
                    styles.cell,
                    exists && {
                      backgroundColor: weekend ? theme.backgroundSelected : theme.backgroundElement,
                    },
                  ]}
                />
              );
            })}
          </View>
        ))}
      </View>
    </View>
  );
}

const months = Array.from({ length: 12 }, (_, index) => index + 1);
const days = Array.from({ length: 31 }, (_, index) => index + 1);
const pad = (value: number) => String(value).padStart(2, '0');
const lastDay = (year: number, month: number) =>
  String(new Date(Date.UTC(year, month, 0, 12)).getUTCDate());

// Os dias de cada evento. Quando dois caem no mesmo dia, aparece o mais curto: o feriado de um dia
// não some embaixo da semana de matrícula.
function marksByDay(events: CalendarEvent[]): Map<string, Marked> {
  const length = (event: CalendarEvent) => Date.parse(event.endsOn) - Date.parse(event.startsOn);
  const marks = new Map<string, Marked>();
  for (const event of [...events].sort((a, b) => length(b) - length(a))) {
    let day = 0;
    for (let date = event.startsOn; date <= event.endsOn; date = addDays(date, 1)) {
      marks.set(date, { event, day: day++ });
    }
  }
  return marks;
}

const styles = StyleSheet.create({
  root: {
    flexDirection: 'row',
    gap: 8,
  },
  names: {
    gap: 2,
  },
  nameCell: {
    flex: 1,
    justifyContent: 'center',
  },
  shortName: {
    lineHeight: 16,
  },
  grid: {
    flex: 1,
    gap: 2,
  },
  row: {
    flexDirection: 'row',
    gap: 2,
  },
  cell: {
    flex: 1,
    aspectRatio: 1,
  },
  on: {
    position: 'absolute',
    top: -2,
    right: -2,
    bottom: -2,
    left: -2,
    borderWidth: 3,
  },
});
