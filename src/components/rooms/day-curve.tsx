import { useState } from 'react';
import { StyleSheet, View, type GestureResponderEvent } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { webClass } from '@/lib/web-class';
import { curveStep, dayEnd, dayStart, formatTime } from '@/lib/timetable';

// As salas livres ao longo do dia, uma barra por meia hora, e ao mesmo tempo o controle da hora:
// arrastar ou tocar nas barras escolhe o horário. Na web quem recebe o toque e o teclado é um
// <input type="range"> transparente por cima (src/areas.css, .day-curve).

const step = 10;
const hours = [7, 9, 11, 13, 15, 17, 19, 21, 23];

const snap = (minute: number) =>
  Math.min(dayEnd, Math.max(dayStart, Math.round(minute / step) * step));

export function DayCurve({
  points,
  total,
  minute,
  onChange,
}: {
  // Salas livres em cada meia hora, das 7h às 23h (freeCurve).
  points: number[];
  total: number;
  minute: number;
  onChange: (minute: number) => void;
}) {
  const theme = useTheme();
  const [width, setWidth] = useState(1);
  const value = snap(minute);
  const current = Math.min(points.length - 1, Math.floor((value - dayStart) / curveStep));
  const range = {
    'aria-label': 'Horário',
    'aria-valuetext': `${formatTime(value)}, ${points[current]} de ${total} salas livres`,
  };
  const follow = ({ nativeEvent }: GestureResponderEvent) =>
    onChange(snap(dayStart + (nativeEvent.locationX / width) * (dayEnd - dayStart)));
  const web = process.env.EXPO_OS === 'web';

  return (
    <View style={styles.root}>
      <View
        style={styles.bars}
        onLayout={({ nativeEvent }) => setWidth(Math.max(1, nativeEvent.layout.width))}
        {...(!web && {
          accessible: true,
          role: 'slider' as const,
          ...range,
          'aria-valuemin': dayStart,
          'aria-valuemax': dayEnd,
          'aria-valuenow': value,
          accessibilityActions: [{ name: 'increment' }, { name: 'decrement' }],
          onAccessibilityAction: ({ nativeEvent }: { nativeEvent: { actionName: string } }) =>
            onChange(snap(value + (nativeEvent.actionName === 'increment' ? 30 : -30))),
          onStartShouldSetResponder: () => true,
          onResponderGrant: follow,
          onResponderMove: follow,
        })}>
        {points.map((count, index) => (
          <View key={index} style={styles.slot} pointerEvents="none">
            <View
              style={[
                {
                  height: `${total ? Math.max(3, (count / total) * 100) : 3}%`,
                  backgroundColor: index === current ? theme.heading : theme.backgroundElement,
                },
                webClass('curve-bar'),
              ]}
            />
          </View>
        ))}
        {web && (
          <input
            type="range"
            className="day-curve"
            min={dayStart}
            max={dayEnd}
            step={step}
            value={value}
            {...range}
            onChange={(event) => onChange(event.target.valueAsNumber)}
          />
        )}
      </View>
      <View style={styles.hours} aria-hidden>
        {hours.map((hour) => (
          <ThemedText key={hour} type="small" themeColor="textSecondary">
            {hour}h
          </ThemedText>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    gap: Spacing.one,
  },
  bars: {
    flexDirection: 'row',
    height: 132,
    gap: 2,
  },
  slot: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  hours: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
});
