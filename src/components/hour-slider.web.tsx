import { useMemo } from 'react';

import { SceneColors } from '@/constants/theme';
import { skyAt } from '@/lib/campus-scene/sky';

import type { HourSliderProps } from './hour-slider';

// Na web, o controle é o do navegador: teclado, toque e leitor de tela já vêm prontos. A aparência
// está em src/global.css (.hour-slider).

const lastMinute = 23 * 60 + 55;

export function HourSlider({ date, minutes, onChange, label, valueText }: HourSliderProps) {
  const track = useMemo(() => skyGradient(date), [date]);
  return (
    <input
      type="range"
      className="hour-slider"
      min={0}
      max={lastMinute}
      step={5}
      value={minutes}
      aria-label={label}
      aria-valuetext={valueText}
      onChange={(event) => onChange(event.target.valueAsNumber)}
      style={{ ['--track' as string]: track }}
    />
  );
}

// O trilho mostra a cor do céu em cada hora do dia.
function skyGradient(date: string) {
  const stops = Array.from({ length: 49 }, (_, i) => {
    const { daylight, warmth } = skyAt(date, i * 30);
    const sky = `color-mix(in srgb, ${SceneColors.skyDay} ${Math.round(daylight * 100)}%, ${SceneColors.skyNight})`;
    return `color-mix(in srgb, ${SceneColors.skyWarm} ${Math.round(warmth * 75)}%, ${sky})`;
  });
  return `linear-gradient(90deg, ${stops.join(', ')})`;
}
