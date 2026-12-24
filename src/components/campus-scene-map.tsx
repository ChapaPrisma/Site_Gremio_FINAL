import { useMemo } from 'react';

import { MapColors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import type { LatLon } from '@/lib/campus-map';
import { sceneBuildings } from '@/lib/campus-scene/places';
import type { CampusSceneProps, SceneFocus, SceneLine } from '@/lib/campus-scene/types';

import { CampusMap, type MapLine, type MapMarker } from './campus-map';

// O mapa em 2D no lugar da maquete: no app, enquanto o 3D carrega e quando o navegador não tem
// WebGL. Mostra os mesmos prédios, bandejões e linha.

// Uns 200 m para cada lado, em graus: um prédio com a vizinhança.
const around = 0.0018;

export function CampusSceneMap({
  buildings,
  restaurants,
  line,
  focus,
  onFocusChange,
  height,
}: CampusSceneProps & { height: number }) {
  const colors = MapColors[useColorScheme() === 'dark' ? 'dark' : 'light'];
  const selected = focus.view === 'place' ? focus.id : null;

  const places = useMemo(
    () => new Map([...buildings, ...restaurants].map(({ id, position }) => [id, position])),
    [buildings, restaurants],
  );
  // Memorizado: o mapa só reenquadra quando o destino muda.
  const fitTo = useMemo(() => pointsOf(focus, places, line), [focus, places, line]);

  const lines: MapLine[] = line
    ? [{ id: line.id, segments: line.segments, color: line.color, width: 5 }]
    : [];
  const markers: MapMarker[] = [
    ...restaurants.map((restaurant) => ({
      id: restaurant.id,
      position: restaurant.position,
      label: `Bandejão ${restaurant.name}: ${restaurant.status}`,
      color: colors.label,
      size: 6,
      hollow: restaurant.state !== 'open',
      showLabel: restaurant.id === selected,
    })),
    ...buildings.map((building) => ({
      id: building.id,
      position: building.position,
      label: building.name,
      color: colors.poliBuilding,
      size: building.id === selected ? 9 : 6,
      showLabel: building.id === selected || building.id === 'bienio',
    })),
  ];

  return (
    <CampusMap
      accessibilityLabel={`Mapa da Cidade Universitária com os prédios da Poli e os bandejões${line ? ` e o trajeto da linha ${line.id}` : ''}`}
      lines={lines}
      markers={markers}
      fitTo={fitTo}
      height={height}
      credit={false}
      onMarkerPress={(id) => onFocusChange({ view: 'place', id })}
    />
  );
}

function pointsOf(
  focus: SceneFocus,
  places: ReadonlyMap<string, LatLon>,
  line: SceneLine | null,
): readonly LatLon[] {
  if (focus.view === 'line' && line) return line.segments.flat();
  if (focus.view === 'campus') return [];
  if (focus.view !== 'place') return sceneBuildings.map(({ position }) => position);
  const at = places.get(focus.id);
  if (!at) return [];
  const [lat, lon] = at;
  return [
    [lat - around, lon - around],
    [lat + around, lon + around],
  ];
}
