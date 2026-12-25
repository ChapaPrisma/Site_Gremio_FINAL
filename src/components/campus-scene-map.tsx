import { useMemo } from 'react';

import { MapColors, SceneColors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import type { LatLon } from '@/lib/campus-map';
import { cepeusp, sceneBuildings } from '@/lib/campus-scene/places';
import type { CampusSceneProps, SceneFocus, SceneLine, SceneRoute } from '@/lib/campus-scene/types';

import { CampusMap, type MapLine, type MapMarker } from './campus-map';

// O mapa em 2D no lugar da maquete: no app, enquanto o 3D carrega e quando o navegador não tem
// WebGL. Mostra os mesmos prédios, bandejões e linha.

// Uns 200 m para cada lado, em graus: um prédio com a vizinhança.
const around = 0.0018;

export function CampusSceneMap({
  buildings,
  restaurants,
  line,
  route,
  focus,
  onPlacePress,
  onPointPress,
  height,
}: CampusSceneProps & { height: number }) {
  const colors = MapColors[useColorScheme() === 'dark' ? 'dark' : 'light'];
  const selected = 'id' in focus ? focus.id : null;

  const places = useMemo(
    () =>
      new Map([...buildings, ...restaurants, cepeusp].map(({ id, position }) => [id, position])),
    [buildings, restaurants],
  );
  // Memorizado: o mapa só reenquadra quando o destino muda.
  const fitTo = useMemo(() => pointsOf(focus, places, line, route), [focus, places, line, route]);

  const lines: MapLine[] = [
    ...(line ? [{ id: line.id, segments: line.segments, color: line.color, width: 5 }] : []),
    ...(route
      ? [
          { id: 'walk-casing', segments: [route.points], color: colors.markerStroke, width: 9 },
          { id: 'walk', segments: [route.points], color: SceneColors.walk, width: 5 },
        ]
      : []),
  ];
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
    ...[...buildings, cepeusp].map((building) => ({
      id: building.id,
      position: building.position,
      label: building.name,
      color: colors.poliBuilding,
      size: building.id === selected ? 9 : 6,
      showLabel: building.id === selected || ['bienio', cepeusp.id].includes(building.id),
    })),
    ...(route
      ? [
          {
            id: 'origin',
            position: route.points[0],
            label: 'Saída',
            color: SceneColors.walk,
            size: 9,
            showLabel: true,
          },
        ]
      : []),
  ];

  return (
    <CampusMap
      accessibilityLabel={`Mapa da Cidade Universitária com os prédios da Poli e os bandejões${line ? ` e o trajeto da linha ${line.id}` : ''}`}
      lines={lines}
      markers={markers}
      fitTo={fitTo}
      height={height}
      credit={false}
      onMarkerPress={(id) => id !== 'origin' && onPlacePress(id)}
      onPress={onPointPress}
    />
  );
}

function pointsOf(
  focus: SceneFocus,
  places: ReadonlyMap<string, LatLon>,
  line: SceneLine | null,
  route: SceneRoute | null,
): readonly LatLon[] {
  if (focus.view === 'line' && line) return line.segments.flat();
  if (focus.view === 'route' && route) return route.points;
  if (focus.view === 'campus') return [];
  if (!('id' in focus)) return sceneBuildings.map(({ position }) => position);
  const at = places.get(focus.id);
  if (!at) return [];
  const [lat, lon] = at;
  return [
    [lat - around, lon - around],
    [lat + around, lon + around],
  ];
}
