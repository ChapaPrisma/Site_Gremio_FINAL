import { useState } from 'react';
import { StyleSheet, View, type GestureResponderEvent } from 'react-native';

import { TouchTarget } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

// Controle da hora do dia, das 0h às 23h55. A web usa hour-slider.web.tsx, com o controle do próprio
// navegador.

export type HourSliderProps = {
  // O dia (AAAA-MM-DD), que muda a cor do trilho na web.
  date: string;
  // Minutos desde 0h.
  minutes: number;
  onChange: (minutes: number) => void;
  label: string;
  // O que o leitor de tela diz: "12h30".
  valueText: string;
};

const lastMinute = 23 * 60 + 55;
const minuteStep = 5;
const thumbWidth = 20;

const snap = (minutes: number) =>
  Math.min(lastMinute, Math.max(0, Math.round(minutes / minuteStep) * minuteStep));

export function HourSlider({ minutes, onChange, label, valueText }: HourSliderProps) {
  const theme = useTheme();
  const [width, setWidth] = useState(0);
  const room = Math.max(1, width - thumbWidth);

  // As partes de dentro não recebem toque, então locationX é sempre a posição no trilho.
  const follow = ({ nativeEvent }: GestureResponderEvent) =>
    onChange(snap(((nativeEvent.locationX - thumbWidth / 2) / room) * lastMinute));

  return (
    <View
      onStartShouldSetResponder={() => true}
      onResponderGrant={follow}
      onResponderMove={follow}
      accessible
      role="slider"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={lastMinute}
      aria-valuenow={minutes}
      aria-valuetext={valueText}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={({ nativeEvent }) =>
        onChange(snap(minutes + (nativeEvent.actionName === 'increment' ? 30 : -30)))
      }
      onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}
      style={styles.root}>
      <View
        pointerEvents="none"
        style={[
          styles.track,
          { backgroundColor: theme.backgroundSelected, borderColor: theme.border },
        ]}
      />
      <View
        pointerEvents="none"
        style={[
          styles.thumb,
          {
            left: (minutes / lastMinute) * room,
            backgroundColor: theme.accent,
            borderColor: theme.text,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    height: TouchTarget,
    justifyContent: 'center',
  },
  track: {
    height: 14,
    borderWidth: 2,
  },
  thumb: {
    position: 'absolute',
    width: thumbWidth,
    height: 34,
    borderWidth: 3,
  },
});
