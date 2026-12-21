import { Link } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import {
  GestureDetector,
  GestureHandlerRootView,
  usePanGesture,
  usePinchGesture,
  useSimultaneousGestures,
} from 'react-native-gesture-handler';
import Svg, { Circle, G, Path, Text as SvgText } from 'react-native-svg';

import { Fonts, MapColors, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useTheme } from '@/hooks/use-theme';
import {
  boxAround,
  campusMap,
  clampView,
  fitView,
  linePath,
  project,
  viewBox,
  zoomAt,
  type LatLon,
  type MapView,
} from '@/lib/campus-map';

import { ThemedText } from './themed-text';
import { ThemedView } from './themed-view';

/*
 * Mapa da Cidade Universitária, desenhado em SVG a partir do OpenStreetMap, sem fundo de mapa
 * de terceiros: o mesmo desenho no site, no iOS e no Android, e funciona sem internet (os dados
 * vão junto com o app, em src/data/campus-map.json). Vai do campus inteiro até o Metrô Butantã.
 * Arrasta com um dedo (ou o mouse), aproxima com pinça ou com os botões + e −.
 * Sempre mostra a atribuição do OpenStreetMap, que a licença ODbL exige.
 *
 * Props:
 * - accessibilityLabel: o que o mapa mostra, para leitores de tela. Obrigatória.
 * - lines: linhas desenhadas por cima do campus, na ordem da lista (a última fica por cima).
 *   Cada uma: { id, segments: [[lat, lon], ...][], color, width? (px, padrão 3), opacity? }.
 * - markers: pontos por cima das linhas, também na ordem da lista. Cada um:
 *   { id, position: [lat, lon], label, color, size? (raio em px, padrão 5),
 *     hollow? (anel com miolo claro, como uma parada), showLabel? (escreve o label ao lado) }.
 *   O label é o nome que o leitor de tela lê e o que onMarkerPress recebe junto com o id.
 * - onMarkerPress(id): chamada quando a pessoa toca num ponto. Sem ela, os pontos não reagem.
 * - fitTo: pontos [lat, lon] que a vista enquadra. Quando a lista muda (outro objeto), o mapa
 *   enquadra de novo; memorize a lista para não reenquadrar a cada renderização. Vazia ou
 *   ausente: o mapa inteiro.
 * - height: altura em px (padrão 380). A largura é a do contêiner.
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
};

type CampusMapProps = {
  accessibilityLabel: string;
  lines?: readonly MapLine[];
  markers?: readonly MapMarker[];
  onMarkerPress?: (id: string) => void;
  fitTo?: readonly LatLon[];
  height?: number;
};

const osmCopyright = 'https://www.openstreetmap.org/copyright';

type Basis = { fitTo?: readonly LatLon[]; width: number; height: number };
const sameBasis = (a: Basis, b: Basis) =>
  a.fitTo === b.fitTo && a.width === b.width && a.height === b.height;

export function CampusMap({
  accessibilityLabel,
  lines = [],
  markers = [],
  onMarkerPress,
  fitTo,
  height = 380,
}: CampusMapProps) {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const colors = MapColors[scheme];
  const theme = useTheme();
  const [width, setWidth] = useState(0);
  // A vista que a pessoa ajustou (arrastando ou com zoom), junto com o enquadramento de onde ela
  // partiu. Quando muda o que enquadrar ou o tamanho do mapa, ela é descartada e o mapa volta a
  // enquadrar fitTo.
  const [adjusted, setAdjusted] = useState<{ basis: Basis; view: MapView } | null>(null);
  const basis: Basis = { fitTo, width, height };
  // Folga de 28 px em volta do que enquadrar, para os pontos da borda não ficarem cortados.
  const fitted = width
    ? fitView(boxAround(fitTo ?? []), width, height, fitTo?.length ? 28 : 0)
    : null;
  const view = adjusted && sameBasis(adjusted.basis, basis) ? adjusted.view : fitted;

  const move = (next: (current: MapView) => MapView) =>
    setAdjusted((previous) => {
      const current = previous && sameBasis(previous.basis, basis) ? previous.view : fitted;
      return current ? { basis, view: clampView(next(current), width, height) } : previous;
    });

  const pan = usePanGesture({
    runOnJS: true,
    onUpdate: (event) =>
      move((v) => ({
        ...v,
        cx: v.cx - event.changeX / v.scale,
        cy: v.cy - event.changeY / v.scale,
      })),
  });
  const pinch = usePinchGesture({
    runOnJS: true,
    onUpdate: (event) =>
      move((v) => zoomAt(v, event.scaleChange, event.focalX, event.focalY, width, height)),
  });
  const gesture = useSimultaneousGestures(pan, pinch);

  const zoomBy = (factor: number) =>
    move((v) => zoomAt(v, factor, width / 2, height / 2, width, height));

  function onLayout(event: LayoutChangeEvent) {
    setWidth(Math.round(event.nativeEvent.layout.width));
  }

  // Tamanhos em pixels de tela viram metros do desenho.
  const px = (size: number) => (view ? size / view.scale : size);

  return (
    <View style={styles.root}>
      <View style={[styles.frame, { height, backgroundColor: colors.background }]}>
        <GestureHandlerRootView style={styles.fill}>
          <View style={styles.fill} onLayout={onLayout} role="img" aria-label={accessibilityLabel}>
            {view && width > 0 && (
              <GestureDetector gesture={gesture}>
                <View style={styles.fill}>
                  <Svg width={width} height={height} viewBox={viewBox(view, width, height)}>
                    <Path d={campusMap.layers.campus} fill={colors.campus} />
                    <Path d={campusMap.layers.water} fill={colors.water} />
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
                        x: x + px(size + 4) * (onRight ? -1 : 1),
                        y: y + px(4),
                        fontSize: px(12),
                        fontWeight: 'bold',
                        fontFamily: Fonts.sans,
                        textAnchor: onRight ? 'end' : 'start',
                      } as const;
                      return (
                        <G
                          key={marker.id}
                          onPress={onMarkerPress ? () => onMarkerPress(marker.id) : undefined}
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
                                {marker.label}
                              </SvgText>
                              <SvgText {...label} fill={colors.label}>
                                {marker.label}
                              </SvgText>
                            </>
                          )}
                        </G>
                      );
                    })}
                  </Svg>
                </View>
              </GestureDetector>
            )}
          </View>

          <View style={styles.controls}>
            <MapButton label="Aproximar" onPress={() => zoomBy(1.5)}>
              +
            </MapButton>
            <MapButton label="Afastar" onPress={() => zoomBy(1 / 1.5)}>
              −
            </MapButton>
          </View>
        </GestureHandlerRootView>
      </View>

      <ThemedText type="small" themeColor="textSecondary">
        Mapa: ©{' '}
        <Link href={osmCopyright} target="_blank">
          <ThemedText type="small" style={{ color: theme.text, textDecorationLine: 'underline' }}>
            colaboradores do OpenStreetMap
          </ThemedText>
        </Link>
        , licença ODbL.
      </ThemedText>
    </View>
  );
}

function MapButton({
  label,
  onPress,
  children,
}: {
  label: string;
  onPress: () => void;
  children: string;
}) {
  const theme = useTheme();
  return (
    <Pressable
      role="button"
      aria-label={label}
      onPress={onPress}
      style={({ pressed }) => pressed && styles.pressed}>
      <ThemedView
        type="background"
        style={[styles.button, { borderColor: theme.backgroundSelected }]}>
        <ThemedText type="smallBold">{children}</ThemedText>
      </ThemedView>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: {
    gap: Spacing.one,
  },
  frame: {
    width: '100%',
    overflow: 'hidden',
    borderRadius: Spacing.two,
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
  button: {
    borderWidth: 1,
    width: 36,
    height: 36,
    borderRadius: Spacing.two,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.7,
  },
});
