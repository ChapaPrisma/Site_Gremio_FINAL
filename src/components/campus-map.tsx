import { useState } from 'react';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import Svg, { Circle, G, Path, Text as SvgText } from 'react-native-svg';

import { Fonts, MapColors, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import {
  boxAround,
  campusMap,
  clampView,
  fitView,
  linePath,
  positionAt,
  project,
  viewBox,
  zoomAt,
  type LatLon,
  type MapView,
} from '@/lib/campus-map';

import { IconButton } from './icon-button';
import { MapGestures } from './map-gestures';
import { TextLink } from './text-link';
import { ThemedText } from './themed-text';

/*
 * Mapa da Cidade Universitária, desenhado em SVG a partir do OpenStreetMap, sem fundo de mapa
 * de terceiros: o mesmo desenho no site, no iOS e no Android, e funciona sem internet (os dados
 * vão junto com o app, em src/data/campus-map.json). Vai do campus inteiro até o Metrô Butantã.
 * Arrasta com o mouse, com dois dedos ou com um dedo que começa de lado (arrastar um dedo para
 * cima ou para baixo rola a página), e aproxima com pinça ou com os botões + e −. Os gestos estão
 * em map-gestures.tsx (iOS e Android) e map-gestures.web.tsx (web).
 * Sempre mostra a atribuição do OpenStreetMap, que a licença ODbL exige.
 *
 * Props:
 * - accessibilityLabel: o que o mapa mostra, para leitores de tela. Obrigatória.
 * - lines: linhas desenhadas por cima do campus, na ordem da lista (a última fica por cima).
 *   Cada uma: { id, segments: [[lat, lon], ...][], color, width? (px, padrão 3), opacity? }.
 * - markers: pontos por cima das linhas, também na ordem da lista. Cada um:
 *   { id, position: [lat, lon], label, color, size? (raio em px, padrão 5),
 *     hollow? (anel com miolo claro, como uma parada), showLabel? (escreve o label ao lado),
 *     shortLabel? (o que escrever no lugar do label),
 *     labelBelow? (embaixo do ponto, quando ao lado cobriria outro nome) }.
 *   O label é o nome que o leitor de tela lê e o que onMarkerPress recebe junto com o id.
 * - onMarkerPress(id): chamada quando a pessoa toca num ponto. Sem ela, os pontos não reagem.
 * - onPress(position): chamada com [lat, lon] quando a pessoa toca fora dos pontos.
 * - fitTo: pontos [lat, lon] que a vista enquadra. Quando a lista muda (outro objeto), o mapa
 *   enquadra de novo; memorize a lista para não reenquadrar a cada renderização. Vazia ou
 *   ausente: o mapa inteiro.
 * - height: altura em px (padrão 380). A largura é a do contêiner.
 * - credit: false quando a própria tela já mostra a atribuição do OpenStreetMap.
 *
 * Coordenadas, projeção e as contas de zoom estão em src/lib/campus-map.ts.
 */

export type MapLine = {
  id: string;
  segments: readonly (readonly LatLon[])[];
  color: string;
  width?: number;
  opacity?: number;
};

export type MapMarker = {
  id: string;
  position: LatLon;
  label: string;
  color: string;
  size?: number;
  hollow?: boolean;
  showLabel?: boolean;
  shortLabel?: string;
  labelBelow?: boolean;
};

type CampusMapProps = {
  accessibilityLabel: string;
  lines?: readonly MapLine[];
  markers?: readonly MapMarker[];
  onMarkerPress?: (id: string) => void;
  onPress?: (position: LatLon) => void;
  fitTo?: readonly LatLon[];
  height?: number;
  credit?: boolean;
};

export const osmCopyright = 'https://www.openstreetmap.org/copyright';

type Basis = { fitTo?: readonly LatLon[]; width: number; height: number };
const sameBasis = (a: Basis, b: Basis) =>
  a.fitTo === b.fitTo && a.width === b.width && a.height === b.height;

export function CampusMap({
  accessibilityLabel,
  lines = [],
  markers = [],
  onMarkerPress,
  onPress,
  fitTo,
  height: maxHeight = 380,
  credit = true,
}: CampusMapProps) {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const colors = MapColors[scheme];
  const [width, setWidth] = useState(0);
  // O mapa inteiro é mais largo que alto: no celular a moldura encolhe, sem faixa vazia.
  const { minX, maxX, minY, maxY } = campusMap.bounds;
  const height =
    fitTo?.length || !width
      ? maxHeight
      : Math.min(maxHeight, Math.round((width * (maxY - minY)) / (maxX - minX)));
  // A vista que a pessoa ajustou (arrastando ou com zoom), junto com o enquadramento de onde ela
  // partiu. Quando muda o que enquadrar ou o tamanho do mapa, ela é descartada e o mapa volta a
  // enquadrar fitTo.
  const [adjusted, setAdjusted] = useState<{ basis: Basis; view: MapView } | null>(null);
  const basis: Basis = { fitTo, width, height };
  // Folga de 28 px em volta do que enquadrar, para os pontos da borda não ficarem cortados.
  // clampView puxa o enquadramento para dentro do desenho, para não sobrar faixa vazia na borda.
  const fitted = width
    ? clampView(
        fitView(boxAround(fitTo ?? []), width, height, fitTo?.length ? 28 : 0),
        width,
        height,
      )
    : null;
  const view = adjusted && sameBasis(adjusted.basis, basis) ? adjusted.view : fitted;

  const move = (next: (current: MapView) => MapView) =>
    setAdjusted((previous) => {
      const current = previous && sameBasis(previous.basis, basis) ? previous.view : fitted;
      return current ? { basis, view: clampView(next(current), width, height) } : previous;
    });

  const pan = (dx: number, dy: number) =>
    move((v) => ({ ...v, cx: v.cx - dx / v.scale, cy: v.cy - dy / v.scale }));
  const zoom = (factor: number, x: number, y: number) =>
    move((v) => zoomAt(v, factor, x, y, width, height));

  // Com onPress, o toque é do mapa inteiro: vale o ponto mais perto do dedo ou, sem nenhum por
  // perto, o lugar tocado.
  const tap = (x: number, y: number) => {
    if (!view || !onPress) return;
    const position = positionAt(view, x, y, width, height);
    const at = project(position);
    const [closest] = markers
      .map(({ id, position: where, size = 5 }) => {
        const point = project(where);
        return { id, gap: Math.hypot(point.x - at.x, point.y - at.y) * view.scale - size };
      })
      .sort((a, b) => a.gap - b.gap);
    if (closest && closest.gap < 12) onMarkerPress?.(closest.id);
    else onPress(position);
  };

  const zoomBy = (factor: number) => zoom(factor, width / 2, height / 2);

  function onLayout(event: LayoutChangeEvent) {
    setWidth(Math.round(event.nativeEvent.layout.width));
  }

  // Tamanhos em pixels de tela viram metros do desenho.
  const px = (size: number) => (view ? size / view.scale : size);

  return (
    <View style={styles.root}>
      <View style={[styles.frame, { height, backgroundColor: colors.background }]}>
        <View style={styles.fill} onLayout={onLayout} role="img" aria-label={accessibilityLabel}>
          {view && width > 0 && (
            <MapGestures onPan={pan} onZoom={zoom} onTap={onPress && tap}>
              <Svg width={width} height={height} viewBox={viewBox(view, width, height)}>
                <Path d={campusMap.layers.campus} fill={colors.campus} />
                <Path d={campusMap.layers.water} fill={colors.water} />
                <Path d={campusMap.layers.cepeusp} fill={colors.sports} />
                <Path d={campusMap.layers.tracks} fill={colors.track} fillRule="evenodd" />
                <Path d={campusMap.layers.courts} fill={colors.court} />
                <Path d={campusMap.layers.pools} fill={colors.water} />
                <Path
                  d={campusMap.layers.footpaths}
                  fill="none"
                  stroke={colors.footpath}
                  strokeWidth={1}
                  vectorEffect="non-scaling-stroke"
                />
                <Path
                  d={campusMap.layers.streets}
                  fill="none"
                  stroke={colors.street}
                  strokeWidth={2.5}
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                />
                <Path
                  d={campusMap.layers.majorRoads}
                  fill="none"
                  stroke={colors.majorRoad}
                  strokeWidth={4}
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                />
                <Path d={campusMap.layers.buildings} fill={colors.building} />
                <Path d={campusMap.layers.poliBuildings} fill={colors.poliBuilding} />

                {lines.map((line) => (
                  <Path
                    key={line.id}
                    d={line.segments.map(linePath).join('')}
                    fill="none"
                    stroke={line.color}
                    strokeOpacity={line.opacity ?? 1}
                    strokeWidth={line.width ?? 3}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    vectorEffect="non-scaling-stroke"
                  />
                ))}

                {markers.map((marker) => {
                  const { x, y } = project(marker.position);
                  const size = marker.size ?? 5;
                  // Na metade direita da tela, o nome vai à esquerda do ponto, para caber.
                  const onRight = x > view.cx;
                  const label = {
                    x: marker.labelBelow ? x : x + px(size + 4) * (onRight ? -1 : 1),
                    y: y + px(marker.labelBelow ? size + 15 : 4),
                    fontSize: px(14),
                    fontFamily: Fonts.bold,
                    textAnchor: marker.labelBelow ? 'middle' : onRight ? 'end' : 'start',
                  } as const;
                  return (
                    <G
                      key={marker.id}
                      onPress={
                        onMarkerPress && !onPress ? () => onMarkerPress(marker.id) : undefined
                      }
                      aria-label={marker.label}>
                      <Circle
                        cx={x}
                        cy={y}
                        r={px(size)}
                        fill={marker.hollow ? colors.markerStroke : marker.color}
                        stroke={marker.hollow ? marker.color : colors.markerStroke}
                        strokeWidth={marker.hollow ? 2.5 : 1.5}
                        vectorEffect="non-scaling-stroke"
                      />
                      {marker.showLabel && (
                        <>
                          {/* Contorno da cor do fundo, por baixo, para o nome se ler sobre as ruas. */}
                          <SvgText
                            {...label}
                            fill={colors.background}
                            stroke={colors.background}
                            strokeWidth={3}
                            vectorEffect="non-scaling-stroke">
                            {marker.shortLabel ?? marker.label}
                          </SvgText>
                          <SvgText {...label} fill={colors.label}>
                            {marker.shortLabel ?? marker.label}
                          </SvgText>
                        </>
                      )}
                    </G>
                  );
                })}
              </Svg>
            </MapGestures>
          )}
        </View>

        <View style={styles.controls}>
          <IconButton name="plus" label="Aproximar" onPress={() => zoomBy(1.5)} />
          <IconButton name="minus" label="Afastar" onPress={() => zoomBy(1 / 1.5)} />
        </View>
      </View>

      {credit && (
        <ThemedText type="small" themeColor="textSecondary">
          Mapa: © <TextLink href={osmCopyright}>colaboradores do OpenStreetMap</TextLink>, licença
          ODbL.
        </ThemedText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    gap: Spacing.one,
  },
  frame: {
    width: '100%',
    overflow: 'hidden',
  },
  fill: {
    flex: 1,
  },
  controls: {
    position: 'absolute',
    top: Spacing.two,
    right: Spacing.two,
    gap: Spacing.one,
  },
});
