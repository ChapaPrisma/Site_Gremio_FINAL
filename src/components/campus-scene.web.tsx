import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { StyleSheet, View } from 'react-native';

import { useReducedMotion } from '@/hooks/use-reduced-motion';
import type { LatLon } from '@/lib/campus-map';
import { listenToGestures } from '@/lib/campus-scene/gestures';
import { placeLabels, type LabelBox, type Rect } from '@/lib/campus-scene/labels';
import type { CampusScene as Scene3D, ScreenAnchor } from '@/lib/campus-scene/scene';
import { cepeusp } from '@/lib/campus-scene/places';
import type { CampusSceneProps } from '@/lib/campus-scene/types';
import { webClass } from '@/lib/web-class';

import { CampusSceneMap } from './campus-scene-map';
import { Chip } from './chip';
import { IconButton } from './icon-button';
import { SceneViews } from './scene-views';
import { ThemedText } from './themed-text';

// Campus em 3D na web. A cena está em src/lib/campus-scene/scene.ts e chega por import(): só quem
// abre esta página baixa o three. Enquanto ela não chega, e quando o navegador não tem WebGL 2 ou
// perde o contexto dele, quem aparece é o mapa em 2D, com os mesmos dados.
//
// As etiquetas são HTML por cima do desenho, para o texto sair nítido. Elas não recebem clique nem
// leitor de tela: a lista de prédios da página diz e faz o mesmo.

type Status = 'loading' | 'ready' | 'unsupported' | 'lost';

type Label = {
  id: string;
  title: string;
  detail?: string;
  look: 'building' | 'open' | 'closed' | 'selected';
  priority: number;
};

const turn = Math.PI / 8;

export function CampusScene(props: CampusSceneProps) {
  const { date, minutes, buildings, restaurants, line, route, focus, onFocusChange } = props;
  const { onPlacePress, onPointPress } = props;
  const [status, setStatus] = useState<Status>('loading');
  const [attempt, setAttempt] = useState(0);
  const [scene, setScene] = useState<Scene3D | null>(null);
  const [height, setHeight] = useState(400);
  const reducedMotion = useReducedMotion();
  // Sem placa de vídeo, cada quadro custa caro.
  const [slow, setSlow] = useState(false);
  // null: roda sozinho, menos com movimento reduzido ou sem placa de vídeo.
  const [busChoice, setBusChoice] = useState<boolean | null>(null);
  const busMoving = busChoice ?? !(reducedMotion || slow);

  const stage = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const controls = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  // O último quadro: se só o texto de uma etiqueta muda, ela é posta de novo sem redesenhar.
  const anchors = useRef<ScreenAnchor[]>([]);

  const selected = 'id' in focus ? focus.id : null;
  const labels: Label[] = [
    ...[...buildings, cepeusp].map(({ id, name, shortName }) => ({
      id,
      title: id === selected ? name : shortName,
      look: id === selected ? ('selected' as const) : ('building' as const),
      // Longe, quando os nomes da Poli não cabem todos, o Biênio fica.
      priority: id === selected ? 3 : id === 'bienio' || id === cepeusp.id ? 1.5 : 1,
    })),
    ...restaurants.map(({ id, name, state, status: detail }) => ({
      id,
      title: `Bandejão ${name}`,
      detail,
      look: state === 'open' ? ('open' as const) : ('closed' as const),
      priority: id === selected ? 3 : state === 'open' ? 2 : 0,
    })),
    ...(route ? [{ id: 'origin', title: 'Saída', look: 'selected' as const, priority: 4 }] : []),
  ];

  function arrangeLabels() {
    if (!layer.current || !stage.current) return;
    const { clientWidth, clientHeight } = stage.current;
    const elements = new Map(
      [...layer.current.children].map((element) => [
        (element as HTMLElement).dataset.place ?? '',
        element as HTMLElement,
      ]),
    );
    const boxes = anchors.current.flatMap(({ id, x, y, visible }): LabelBox[] => {
      const element = elements.get(id);
      if (!element || !visible) return [];
      const priority = Number(element.dataset.priority);
      return [{ id, x, y, width: element.offsetWidth, height: element.offsetHeight, priority }];
    });
    const pointOf = new Map(boxes.map(({ id, x }) => [id, x]));
    const placed = placeLabels(
      boxes,
      clientWidth,
      clientHeight,
      [controls, bar].flatMap((ref) => (ref.current ? [areaOf(ref.current)] : [])),
    );
    const shown = new Map(placed.map((label) => [label.id, label]));
    for (const [id, element] of elements) {
      const place = shown.get(id);
      element.style.visibility = place ? 'visible' : 'hidden';
      if (!place) continue;
      element.style.transform = `translate(${place.left.toFixed(1)}px, ${place.top.toFixed(1)}px)`;
      element.style.setProperty('--stem', `${place.stem.toFixed(1)}px`);
      element.style.setProperty('--at', `${((pointOf.get(id) ?? 0) - place.left).toFixed(1)}px`);
    }
  }

  // Um toque vale para a etiqueta embaixo dele ou, sem ela, para o prédio ou o ponto do chão.
  function tapAt(x: number, y: number, current: Scene3D) {
    const { left, top } = layer.current?.getBoundingClientRect() ?? { left: 0, top: 0 };
    const label = [...(layer.current?.children ?? [])].find((element) => {
      if ((element as HTMLElement).style.visibility !== 'visible') return false;
      const box = element.getBoundingClientRect();
      return (
        x >= box.left - left - 6 &&
        x <= box.right - left + 6 &&
        y >= box.top - top - 6 &&
        y <= box.bottom - top + 6
      );
    });
    const found: string | LatLon | null =
      (label as HTMLElement | undefined)?.dataset.place ?? current.pick(x, y);
    if (typeof found !== 'string') {
      if (found) onPointPress(found);
    } else if (found !== 'origin') onPlacePress(found);
  }

  // A cena vive fora do React; estas referências levam a ela as funções da última renderização.
  const latest = useRef({ arrangeLabels, tapAt });
  useLayoutEffect(() => {
    latest.current = { arrangeLabels, tapAt };
    arrangeLabels();
  });

  useEffect(() => {
    const host = stage.current;
    if (!host) return;
    // Ao voltar para a página anterior, a tela some e mede zero: fica a última altura.
    const resize = new ResizeObserver(() => {
      if (host.clientHeight) setHeight(host.clientHeight);
    });
    resize.observe(host);
    return () => resize.disconnect();
  }, []);

  useEffect(() => {
    const host = stage.current;
    if (!host) return;
    const canvas = document.createElement('canvas');
    canvas.className = 'campus-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    let current: Scene3D | null = null;
    const cleanups: (() => void)[] = [];
    let cancelled = false;

    async function open(container: HTMLDivElement) {
      const support = webglSupport();
      if (support === 'none') {
        setStatus('unsupported');
        return;
      }
      try {
        const { createCampusScene } = await import('@/lib/campus-scene/scene');
        if (cancelled) return;
        let first = true;
        setSlow(support === 'software');
        const created = await createCampusScene({
          canvas,
          buildings,
          restaurants,
          small: container.clientWidth < 700,
          slow: support === 'software',
          onFrame(next) {
            anchors.current = next;
            latest.current.arrangeLabels();
            if (first) setStatus('ready');
            first = false;
          },
        });
        if (cancelled) {
          created.dispose();
          return;
        }
        current = created;
        container.prepend(canvas);
        created.resize(container.clientWidth, container.clientHeight);

        const resize = new ResizeObserver(() =>
          created.resize(container.clientWidth, container.clientHeight),
        );
        resize.observe(container);
        let onScreen = true;
        const updateVisible = () => created.setVisible(onScreen && !document.hidden);
        const intersection = new IntersectionObserver(([entry]) => {
          onScreen = entry.isIntersecting;
          updateVisible();
        });
        intersection.observe(container);
        document.addEventListener('visibilitychange', updateVisible);
        const onLost = () => {
          setScene(null);
          setStatus('lost');
        };
        canvas.addEventListener('webglcontextlost', onLost);
        const stopGestures = listenToGestures(canvas, {
          rotate: created.rotate,
          pan: created.pan,
          zoom: created.zoom,
          tap(x, y) {
            latest.current.tapAt(x, y, created);
          },
        });
        cleanups.push(() => {
          resize.disconnect();
          intersection.disconnect();
          document.removeEventListener('visibilitychange', updateVisible);
          canvas.removeEventListener('webglcontextlost', onLost);
          stopGestures();
        });
        setScene(created);
      } catch (error) {
        // Sem rede para baixar o three, ou sem placa de vídeo: fica o mapa em 2D.
        console.warn('Maquete em 3D indisponível.', error);
        if (!cancelled) setStatus('unsupported');
      }
    }
    open(host);

    return () => {
      cancelled = true;
      for (const cleanup of cleanups) cleanup();
      current?.dispose();
      canvas.remove();
    };
    // Os lugares não mudam de posição: a cena só é refeita quando a pessoa pede ("Tentar de novo").
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attempt]);

  useEffect(() => scene?.setCalm(reducedMotion), [scene, reducedMotion]);
  useEffect(() => scene?.setTime(date, minutes), [scene, date, minutes]);
  // A linha e o caminho antes do foco: enquadrar depende deles.
  useEffect(() => scene?.setLine(line), [scene, line]);
  useEffect(() => scene?.setRoute(route), [scene, route]);
  useEffect(() => scene?.setFocus(focus), [scene, focus]);
  useEffect(() => scene?.setBusMoving(busMoving), [scene, busMoving]);
  useEffect(
    () => scene?.setRestaurants(new Map(restaurants.map(({ id, state }) => [id, state]))),
    [scene, restaurants],
  );

  function onKeyDown(event: KeyboardEvent) {
    if (!scene || event.altKey || event.ctrlKey || event.metaKey) return;
    const pan = event.shiftKey;
    const keys: Record<string, () => void> = {
      ArrowLeft: () => (pan ? scene.pan(60, 0) : scene.rotate(-turn / 2)),
      ArrowRight: () => (pan ? scene.pan(-60, 0) : scene.rotate(turn / 2)),
      ArrowUp: () => (pan ? scene.pan(0, 60) : scene.rotate(0, 0.1)),
      ArrowDown: () => (pan ? scene.pan(0, -60) : scene.rotate(0, -0.1)),
      '+': () => scene.zoom(0.8, true),
      '=': () => scene.zoom(0.8, true),
      '-': () => scene.zoom(1.25, true),
    };
    const action = keys[event.key];
    if (!action) return;
    event.preventDefault();
    action();
  }

  const ready = status === 'ready' && scene !== null;
  return (
    <View style={[styles.root, webClass('campus-root')]}>
      <div className="campus-view" ref={stage}>
        {!ready && <CampusSceneMap {...props} height={height} />}
        <div
          className="campus-keys"
          hidden={!ready}
          tabIndex={ready ? 0 : -1}
          role="application"
          aria-label="Maquete da Cidade Universitária"
          aria-describedby="campus-help"
          onKeyDown={onKeyDown}
        />
        <div className="campus-labels" ref={layer} aria-hidden hidden={!ready}>
          {labels.map(({ id, title, detail, look, priority }) => (
            <div
              key={id}
              className={`campus-label campus-label-${look}`}
              data-place={id}
              data-priority={priority}>
              {title}
              {detail && <span>{detail}</span>}
            </div>
          ))}
        </div>
        {ready && (
          <div className="campus-controls" ref={controls}>
            <IconButton name="plus" label="Aproximar" onPress={() => scene.zoom(0.7, true)} />
            <IconButton name="minus" label="Afastar" onPress={() => scene.zoom(1 / 0.7, true)} />
            <IconButton
              name="turnLeft"
              label="Girar para a esquerda"
              onPress={() => scene.rotate(-turn)}
            />
            <IconButton
              name="turnRight"
              label="Girar para a direita"
              onPress={() => scene.rotate(turn)}
            />
          </div>
        )}
        <div className="campus-bar" ref={bar}>
          <SceneViews onFocusChange={onFocusChange} />
          {ready && line && (
            <Chip role="button" onPress={() => setBusChoice(!busMoving)}>
              {busMoving ? 'Parar o ônibus' : 'Rodar o ônibus'}
            </Chip>
          )}
          {status === 'lost' && (
            <Chip
              role="button"
              onPress={() => {
                setStatus('loading');
                setAttempt(attempt + 1);
              }}>
              Tentar de novo
            </Chip>
          )}
        </div>
      </div>
      <ThemedText type="small" nativeID="campus-help" aria-live="polite">
        {status === 'ready' ? (
          <>
            <span className="campus-help-touch">
              Um dedo de lado gira. Dois dedos arrastam e aproximam.
            </span>
            <span className="campus-help-mouse">
              Arraste para girar. Para aproximar, use os botões ou Ctrl e a roda do mouse. No
              teclado, setas, + e −.
            </span>
          </>
        ) : (
          messages[status]
        )}
      </ThemedText>
    </View>
  );
}

const messages: Record<Exclude<Status, 'ready'>, string> = {
  loading: 'Carregando a maquete. Enquanto isso, o mapa.',
  unsupported: 'Este navegador não abriu a maquete em 3D. O mapa mostra os mesmos lugares.',
  lost: 'A maquete em 3D parou neste aparelho. O mapa mostra os mesmos lugares.',
};

// A área dos botões, que as etiquetas não cobrem.
function areaOf({
  offsetLeft: left,
  offsetTop: top,
  offsetWidth,
  offsetHeight,
}: HTMLElement): Rect {
  return { left, top, right: left + offsetWidth, bottom: top + offsetHeight };
}

// O three precisa de WebGL 2. Testar antes evita baixar o código à toa. "software": o navegador
// desenha pelo processador, sem placa de vídeo, e cada quadro demora.
function webglSupport(): 'none' | 'software' | 'full' {
  const context = document.createElement('canvas').getContext('webgl2');
  if (!context) return 'none';
  const info = context.getExtension('WEBGL_debug_renderer_info');
  const renderer = String(context.getParameter(info?.UNMASKED_RENDERER_WEBGL ?? context.RENDERER));
  context.getExtension('WEBGL_lose_context')?.loseContext();
  return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(renderer)
    ? 'software'
    : 'full';
}

const styles = StyleSheet.create({
  root: {
    gap: 8,
  },
});
