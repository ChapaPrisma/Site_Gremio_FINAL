import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  GestureDetector,
  GestureHandlerRootView,
  usePanGesture,
  usePinchGesture,
  useSimultaneousGestures,
  useTapGesture,
} from 'react-native-gesture-handler';

// Gestos do mapa do campus no iOS e no Android (na web, map-gestures.web.tsx).
// - Arrasto com um dedo só começa se o dedo for primeiro para o lado: arrastar para cima ou para
//   baixo continua rolando a página, para o mapa não prender quem só quer passar por ele.
// - Com dois dedos, arrasta em qualquer direção e aproxima ou afasta com pinça.

export type MapGesturesProps = {
  children: ReactNode;
  // Deslocamento em pixels de tela desde o último evento.
  onPan: (dx: number, dy: number) => void;
  // Fator de zoom desde o último evento e o ponto da tela que fica parado.
  onZoom: (factor: number, x: number, y: number) => void;
  // Um toque parado, no ponto da tela.
  onTap?: (x: number, y: number) => void;
};

export function MapGestures({ children, onPan, onZoom, onTap }: MapGesturesProps) {
  const sideways = usePanGesture({
    runOnJS: true,
    maxPointers: 1,
    activeOffsetX: [-10, 10],
    failOffsetY: [-10, 10],
    onUpdate: (event) => onPan(event.changeX, event.changeY),
  });
  const twoFingers = usePanGesture({
    runOnJS: true,
    minPointers: 2,
    onUpdate: (event) => onPan(event.changeX, event.changeY),
  });
  const pinch = usePinchGesture({
    runOnJS: true,
    onUpdate: (event) => onZoom(event.scaleChange, event.focalX, event.focalY),
  });
  const tap = useTapGesture({
    runOnJS: true,
    enabled: onTap !== undefined,
    onActivate: (event) => onTap?.(event.x, event.y),
  });
  const gesture = useSimultaneousGestures(sideways, twoFingers, pinch, tap);

  return (
    <GestureHandlerRootView style={styles.fill}>
      <GestureDetector gesture={gesture}>
        <View style={styles.fill}>{children}</View>
      </GestureDetector>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  fill: {
    flex: 1,
  },
});
