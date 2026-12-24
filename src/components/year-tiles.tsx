import { useMemo, useRef, type ComponentRef } from 'react';
import { StyleSheet, useWindowDimensions, View, type GestureResponderEvent } from 'react-native';

import { trackTile } from '@/art/tiles';
import { useTheme } from '@/hooks/use-theme';
import { addDays, monthLabel, weekdayOf, type CalendarEvent } from '@/lib/calendar';
import { webClass } from '@/lib/web-class';

import { Art } from './art';
import { ThemedText } from './themed-text';

type Marked = { event: CalendarEvent; day: number };
type Marks = Map<string, Marked>;

type Props = {
  year: number;
  events: CalendarEvent[];
  tracks: string[];
  selected?: CalendarEvent;
  onSelect: (event: CalendarEvent) => void;
};

// O ano inteiro em azulejos: um quadrado por dia, com desenho em cada dia que tem data. Na tela
// larga é um painel com uma linha por mês; no celular, onde 31 quadrados não cabem lado a lado, são
// doze calendários pequenos. Tocar (ou arrastar o dedo) escolhe a data mais próxima. É um atalho
// visual da lista de baixo, que tem tudo escrito: por isso o leitor de tela e o teclado passam
// direto por ele. Só aparece depois que as datas chegam; a largura já é conhecida.
export function YearTiles(props: Props) {
  const { width } = useWindowDimensions();
  const marks = useMemo(() => marksByDay(props.events), [props.events]);
  return width < 900 ? (
    <View aria-hidden style={styles.calendars}>
      {months.map((month) => (
        <MonthTiles key={month} {...props} month={month} marks={marks} narrow={width < 600} />
      ))}
    </View>
  ) : (
    <YearPanel {...props} marks={marks} />
  );
}

function YearPanel({ year, tracks, selected, onSelect, marks }: Props & { marks: Marks }) {
  const grid = useRef<ComponentRef<typeof View>>(null);

  function pick({ nativeEvent: { pageX, pageY } }: GestureResponderEvent) {
    grid.current?.measure((_x, _y, width, height, left, top) => {
      const month = Math.floor(((pageY - top) / height) * 12) + 1;
      const day = ((pageX - left) / width) * 31 + 0.5;
      const nearest = nearestMark(marks, year, month, (other) => Math.abs(other - day));
      if (nearest && nearest.id !== selected?.id) onSelect(nearest);
    });
  }

  return (
    <View aria-hidden style={styles.root}>
      <View style={styles.names}>
        {months.map((month) => (
          <View key={month} style={styles.nameCell}>
            <ThemedText type="smallBold">{monthName(year, month)}</ThemedText>
          </View>
        ))}
      </View>
      <View
        ref={grid}
        style={[styles.grid, webClass('year-grid')]}
        onStartShouldSetResponder={() => true}
        onResponderGrant={pick}
        onResponderMove={pick}>
        {months.map((month) => (
          <View key={month} style={styles.row} pointerEvents="none">
            {days.map((day) => (
              <Day
                key={day}
                date={dateOf(year, month, day)}
                exists={day <= lastDay(year, month)}
                {...{ marks, tracks, selected }}
              />
            ))}
          </View>
        ))}
      </View>
    </View>
  );
}

// Um mês do celular, de domingo a sábado.
function MonthTiles({
  year,
  month,
  tracks,
  selected,
  onSelect,
  marks,
  narrow,
}: Props & { month: number; marks: Marks; narrow: boolean }) {
  const grid = useRef<ComponentRef<typeof View>>(null);
  // Quantos quadrados vazios antes do dia 1º.
  const offset = weekdayOf(dateOf(year, month, 1));

  function pick({ nativeEvent: { pageX, pageY } }: GestureResponderEvent) {
    grid.current?.measure((_x, _y, width, _height, left, top) => {
      const side = width / 7;
      const nearest = nearestMark(marks, year, month, (day) => {
        const square = day - 1 + offset;
        const x = left + ((square % 7) + 0.5) * side;
        const y = top + (Math.floor(square / 7) + 0.5) * side;
        return Math.hypot(pageX - x, pageY - y);
      });
      if (nearest && nearest.id !== selected?.id) onSelect(nearest);
    });
  }

  return (
    <View style={[styles.calendar, { width: narrow ? '30%' : '22%' }]}>
      <ThemedText type="smallBold">{monthName(year, month)}</ThemedText>
      <View
        ref={grid}
        style={[styles.calendarGrid, webClass('year-grid')]}
        onStartShouldSetResponder={() => true}
        onResponderGrant={pick}
        onResponderMove={pick}>
        {Array.from({ length: offset + lastDay(year, month) }, (_, square) => (
          <View key={square} style={styles.square} pointerEvents="none">
            {square >= offset && (
              <Day
                date={dateOf(year, month, square - offset + 1)}
                exists
                {...{ marks, tracks, selected }}
              />
            )}
          </View>
        ))}
      </View>
    </View>
  );
}

function Day({
  date,
  exists,
  marks,
  tracks,
  selected,
}: {
  date: string;
  exists: boolean;
  marks: Marks;
  tracks: string[];
  selected?: CalendarEvent;
}) {
  const theme = useTheme();
  const mark = marks.get(date);
  if (!exists) return <View style={styles.cell} />;
  if (!mark) {
    const weekend = weekdayOf(date) % 6 === 0;
    return (
      <View
        style={[
          styles.cell,
          { backgroundColor: weekend ? theme.backgroundSelected : theme.backgroundElement },
        ]}
      />
    );
  }
  return (
    <View style={styles.cell}>
      <Art
        svg={trackTile(tracks.indexOf(mark.event.track), mark.day)}
        style={StyleSheet.absoluteFill}
      />
      {mark.event.id === selected?.id && <View style={[styles.on, { borderColor: theme.text }]} />}
    </View>
  );
}

const months = Array.from({ length: 12 }, (_, index) => index + 1);
const days = Array.from({ length: 31 }, (_, index) => index + 1);
const pad = (value: number) => String(value).padStart(2, '0');
const dateOf = (year: number, month: number, day: number) => `${year}-${pad(month)}-${pad(day)}`;
const lastDay = (year: number, month: number) =>
  new Date(Date.UTC(year, month, 0, 12)).getUTCDate();
const monthName = (year: number, month: number) =>
  monthLabel(`${year}-${pad(month)}`).split(' ')[0];

// A data do mês mais perto do toque, na distância que cada desenho do ano usa.
function nearestMark(
  marks: Marks,
  year: number,
  month: number,
  distance: (day: number) => number,
): CalendarEvent | undefined {
  return days
    .flatMap((day) => {
      const mark = marks.get(dateOf(year, month, day));
      return mark ? [{ event: mark.event, distance: distance(day) }] : [];
    })
    .sort((a, b) => a.distance - b.distance)[0]?.event;
}

// Os dias de cada evento. Quando dois caem no mesmo dia, aparece o mais curto: o feriado de um dia
// não some embaixo da semana de matrícula.
function marksByDay(events: CalendarEvent[]): Marks {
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
  calendars: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 16,
  },
  calendar: {
    gap: 4,
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  square: {
    width: `${100 / 7}%`,
    flexDirection: 'row',
    padding: 0.5,
  },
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
