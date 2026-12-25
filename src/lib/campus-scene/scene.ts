import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  Color,
  ConeGeometry,
  DataTexture,
  DirectionalLight,
  Group,
  HemisphereLight,
  IcosahedronGeometry,
  InstancedMesh,
  LineBasicMaterial,
  LineSegments,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  PerspectiveCamera,
  Plane,
  PlaneGeometry,
  Points,
  PointsMaterial,
  Raycaster,
  Scene,
  SphereGeometry,
  SRGBColorSpace,
  Vector2,
  Vector3,
  WebGLRenderer,
  type Material,
  type Object3D,
  type Texture,
} from 'three';

import { SceneColors } from '@/constants/theme';
import { project, unproject, type LatLon, type Point } from '@/lib/campus-map';

import {
  blendCamera,
  cameraPosition,
  clampCamera,
  fieldOfView,
  fitCamera,
  panCamera,
  type CameraView,
  type Margins,
  type Spot,
} from './camera';
import {
  edgeGeometry,
  flatGeometry,
  litTexture,
  ribbonGeometry,
  wallGeometry,
  wallTexture,
} from './meshes';
import type { Shape } from './geometry';
import { buildCampusModel, queueLength, queueOffset, type ModelBuilding } from './model';
import { queueFigure } from './queue-figures';
import { inSteps, positionOn, trackInside, type Track } from './route';
import { skyAt } from './sky';
import type {
  RestaurantState,
  SceneBuilding,
  SceneFocus,
  SceneLine,
  SceneRestaurant,
  SceneRoute,
} from './types';

// A cena em 3D da maquete do campus. Só este arquivo e os vizinhos meshes.ts e queue-figures.ts
// usam o three, e só src/components/campus-scene.web.tsx os carrega, por import(), para o resto do
// site não pagar por eles.
//
// Nada roda parado: um quadro só é desenhado quando algo muda (invalidate) e, em sequência, só
// enquanto a câmera anda ou o ônibus roda. Fora da tela ou com a aba escondida, nem isso.

// Onde está cada lugar na tela, para as etiquetas.
export type ScreenAnchor = { id: string; x: number; y: number; visible: boolean };

export type CampusScene = {
  setTime: (date: string, minutes: number) => void;
  setRestaurants: (states: ReadonlyMap<string, RestaurantState>) => void;
  setLine: (line: SceneLine | null) => void;
  /** O caminho a pé, com um alfinete na saída. */
  setRoute: (route: SceneRoute | null) => void;
  setBusMoving: (moving: boolean) => void;
  setCalm: (calm: boolean) => void;
  /** Leva a câmera até o destino; na primeira vez, já começa lá. */
  setFocus: (focus: SceneFocus) => void;
  rotate: (radians: number, tilt?: number) => void;
  pan: (dx: number, dy: number) => void;
  /** Menor que 1 aproxima. */
  zoom: (factor: number, animated?: boolean) => void;
  /** O que há embaixo de um ponto da tela, em pixels: um lugar (o id) ou um ponto do chão. */
  pick: (x: number, y: number) => string | LatLon | null;
  resize: (width: number, height: number) => void;
  /** Falso: não desenha nada até voltar a ser verdadeiro. */
  setVisible: (visible: boolean) => void;
  invalidate: () => void;
  dispose: () => void;
};

type Options = {
  canvas: HTMLCanvasElement;
  buildings: readonly Pick<SceneBuilding, 'id' | 'position'>[];
  restaurants: readonly Pick<SceneRestaurant, 'id' | 'position'>[];
  // Tela pequena: menos árvores.
  small: boolean;
  // Navegador que desenha sem placa de vídeo: sem sombra e com menos detalhe, para não travar.
  slow: boolean;
  onFrame: (anchors: ScreenAnchor[]) => void;
};

// A mesma faixa numa das larguras de routeWidths.
type Ribbon = { from: number; mesh: Mesh<BufferGeometry, MeshBasicMaterial> };

const flightMs = 900;
const walkMs = 1100;
const busSpeed = 45;
// De longe, a faixa do trajeto engorda para continuar visível: a partir de que distância da câmera e
// com que largura, em metros.
const routeWidths = [
  { from: 0, width: 12 },
  { from: 1300, width: 16 },
  { from: 2200, width: 22 },
];
const personHeight = 26;
const pinHeight = 34;
// O ângulo da vista de abertura: de sudoeste, com o rio ao fundo.
const homeAngle = { heading: -0.32, tilt: 0.72 };
const wideAngle = { heading: -0.32, tilt: 1 };

export async function createCampusScene({
  canvas,
  buildings,
  restaurants,
  small,
  slow,
  onFrame,
}: Options): Promise<CampusScene> {
  const model = buildCampusModel(buildings, restaurants, slow ? 300 : small ? 700 : 1300);
  // Devolve a vez à página entre as duas partes pesadas: montar a planta e montar a cena.
  await new Promise((resolve) => setTimeout(resolve));

  const renderer = new WebGLRenderer({ canvas, antialias: !slow });
  renderer.shadowMap.enabled = !slow;
  renderer.shadowMap.autoUpdate = false;
  const scene = new Scene();
  const camera = new PerspectiveCamera(fieldOfView, 1, 10, 9000);

  // ---- materiais e formas
  const add = <T extends Object3D>(object: T, casts = false, receives = false) => {
    object.castShadow = casts;
    object.receiveShadow = receives;
    scene.add(object);
    return object;
  };
  const textures: Texture[] = [];
  const keep = <T extends Texture>(texture: T) => {
    textures.push(texture);
    return texture;
  };
  const plain = (color: string) => new MeshLambertMaterial({ color });

  const ground = model.ground.map((shape) => ({ shape, height: 0 }));
  add(new Mesh(flatGeometry(ground), plain(SceneColors.grass)), false, true);
  add(new Mesh(wallGeometry(ground, -40), plain(SceneColors.soil)));
  add(
    new Mesh(
      flatGeometry(model.water.map((shape) => ({ shape, height: 0.25 }))),
      plain(SceneColors.water),
    ),
    false,
    true,
  );
  const flat = (shapes: readonly Shape[], height: number, material: Material) =>
    add(new Mesh(flatGeometry(shapes.map((shape) => ({ shape, height }))), material), false, true);
  const { sports } = model;
  const sportsGround = new MeshLambertMaterial({ emissive: SceneColors.sports });
  const sportsArea = flat(sports.area, 0.15, sportsGround);
  flat(sports.tracks, 0.25, plain(SceneColors.track));
  flat(sports.courts, 0.35, plain(SceneColors.court));
  flat(sports.pools, 0.35, plain(SceneColors.water));
  const paths: [typeof model.streets, number, number, string][] = [
    [model.footpaths, 4, 0.4, SceneColors.footpath],
    [model.streets, 10, 0.7, SceneColors.road],
    [model.majorRoads, 18, 1, SceneColors.road],
  ];
  for (const [lines, width, height, color] of paths) {
    add(new Mesh(ribbonGeometry(lines, width, height, model.inside), plain(color)), false, true);
  }

  const lit = keep(litTexture(SceneColors.glow));
  // Todas as paredes e telhados que acendem à noite.
  const wallMaterials: MeshLambertMaterial[] = [];
  const roofMaterials: MeshLambertMaterial[] = [];
  // glows: o telhado tem luz própria à noite, para o destaque continuar visível.
  const skins = {
    building: { color: SceneColors.building, walls: SceneColors.window, glows: false },
    poli: { color: SceneColors.poli, walls: SceneColors.poliWindow, glows: true },
    selected: { color: SceneColors.selected, walls: SceneColors.selectedWindow, glows: true },
    open: {
      color: SceneColors.restaurantOpen,
      walls: SceneColors.restaurantOpenWindow,
      glows: true,
    },
    closed: {
      color: SceneColors.restaurantClosed,
      walls: SceneColors.restaurantClosedWindow,
      glows: false,
    },
    unknown: { color: SceneColors.building, walls: SceneColors.window, glows: false },
    sports: { color: SceneColors.sportsBuilding, walls: SceneColors.sportsWindow, glows: true },
  };
  type Skin = keyof typeof skins;
  const skinTexture = ({ color, walls }: (typeof skins)[Skin]) => keep(wallTexture(color, walls));
  const wallTextures: Record<Skin, Texture> = {
    building: skinTexture(skins.building),
    poli: skinTexture(skins.poli),
    selected: skinTexture(skins.selected),
    open: skinTexture(skins.open),
    closed: skinTexture(skins.closed),
    unknown: skinTexture(skins.unknown),
    sports: skinTexture(skins.sports),
  };

  function addBuildings(parts: readonly ModelBuilding[], skin: Skin) {
    const walls = new MeshLambertMaterial({
      map: wallTextures[skin],
      emissive: SceneColors.building,
      emissiveMap: lit,
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
    });
    const roof = new MeshLambertMaterial({
      color: skins[skin].color,
      emissive: skins[skin].glows ? skins[skin].color : 'black',
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
    });
    wallMaterials.push(walls);
    roofMaterials.push(roof);
    const meshes = [
      add(new Mesh(wallGeometry(parts), walls), true, true),
      add(new Mesh(flatGeometry(parts), roof), true, true),
    ];
    return {
      meshes,
      wear(next: Skin) {
        walls.map = wallTextures[next];
        roof.color.set(skins[next].color);
        roof.emissive.set(skins[next].glows ? skins[next].color : 'black');
      },
    };
  }

  roofMaterials.push(sportsGround);
  addBuildings(model.others, 'building');
  addBuildings(sports.parts, 'sports');
  const poli = new Map(model.poli.map(({ id, parts }) => [id, addBuildings(parts, 'poli')]));
  const homes = new Map(
    model.restaurants.map(({ id, parts }) => [id, addBuildings(parts, 'unknown')]),
  );
  const edges = new LineBasicMaterial({ color: SceneColors.outline, transparent: true });
  const allParts = [
    ...model.others,
    ...[...model.poli, ...model.restaurants, sports].flatMap((p) => p.parts),
  ];
  add(new LineSegments(edgeGeometry(allParts), edges));

  // ---- árvores
  const crowns = add(
    new InstancedMesh(
      new IcosahedronGeometry(9, 1),
      plain(SceneColors.building),
      model.trees.length,
    ),
    true,
    true,
  );
  const matrix = new Matrix4();
  const treeColors = SceneColors.trees.map((color) => new Color(color));
  model.trees.forEach(({ x, y, size, shade }, i) => {
    crowns.setMatrixAt(i, matrix.makeScale(size, size * 1.15, size).setPosition(x, 8 * size, y));
    crowns.setColorAt(i, treeColors[Math.floor(shade * treeColors.length)]);
  });

  // ---- postes, que só aparecem à noite
  const lampPositions = new BufferGeometry();
  lampPositions.setAttribute(
    'position',
    new BufferAttribute(new Float32Array(model.lamps.flatMap((p) => [p.x, 9, p.y])), 3),
  );
  const lampMaterial = new PointsMaterial({
    color: SceneColors.glow,
    size: 30,
    map: keep(glowTexture()),
    transparent: true,
    depthWrite: false,
  });
  const lamps = add(new Points(lampPositions, lampMaterial));

  // ---- fila, só ilustração: sempre do mesmo tamanho
  const figure = new PlaneGeometry((personHeight * 82) / 120, personHeight).translate(
    0,
    personHeight / 2,
    0,
  );
  const people = Array.from({ length: queueLength }, (_, i) => {
    const map = keep(queueFigure(i, () => invalidate()));
    return new MeshLambertMaterial({
      map,
      emissive: SceneColors.sticker,
      emissiveMap: map,
      emissiveIntensity: 0.35,
      alphaTest: 0.5,
    });
  });
  const queues = new Map(
    model.restaurants.map(({ id, queue }) => {
      const group = new Group();
      people.forEach((material, i) => {
        const person = new Mesh(figure, material);
        person.position.set(queue.x + queueOffset(i), 1, queue.y + (i % 2) * 4);
        group.add(person);
      });
      group.visible = false;
      return [id, add(group)];
    }),
  );

  // ---- linha de ônibus
  const routeMaterial = new MeshBasicMaterial();
  // Contorno claro, para a faixa se destacar do chão à noite.
  const casingMaterial = new MeshBasicMaterial({ color: SceneColors.routeCasing });
  let routes: Ribbon[] = [];
  let track: Track | null = null;
  let traveled = 0;
  const bus = new Group();
  const busPaint = plain(SceneColors.busBody);
  const busParts: [number, number, number, number, MeshLambertMaterial][] = [
    [34, 5, 13, 4.5, busPaint],
    [34, 6, 13, 10, plain(SceneColors.busBody)],
    [30.5, 4, 13.6, 10.4, plain(SceneColors.busWindow)],
    [34, 2, 13, 14, busPaint],
  ];
  for (const [width, height, depth, y, material] of busParts) {
    const part = new Mesh(new BoxGeometry(width, height, depth), material);
    part.position.y = y;
    bus.add(part);
  }
  bus.visible = false;
  add(bus);

  // ---- caminho a pé
  const walkMaterial = new MeshBasicMaterial({ color: SceneColors.walk });
  let walk: Ribbon[] = [];
  let walkSpots: Spot[] = [];
  // O caminho se desenha da saída ao destino. null: já está inteiro.
  let walkStart: number | null = null;
  const pin = new Group();
  const tip = new Mesh(new ConeGeometry(7, pinHeight - 10, 16), walkMaterial);
  tip.rotation.x = Math.PI;
  tip.position.y = (pinHeight - 10) / 2;
  const head = new Mesh(new SphereGeometry(10, 20, 14), walkMaterial);
  head.position.y = pinHeight - 10;
  const hole = new Mesh(new SphereGeometry(5, 14, 10), casingMaterial);
  hole.position.y = pinHeight - 1;
  pin.add(tip, head, hole);
  pin.visible = false;
  add(pin);

  /** Troca uma faixa por outra, uma para cada largura de routeWidths. */
  function redraw(
    old: Ribbon[],
    lines: Point[][],
    height: number,
    material: MeshBasicMaterial,
  ): Ribbon[] {
    for (const { mesh } of old) {
      scene.remove(mesh);
      mesh.geometry.dispose();
    }
    if (!lines.length) return [];
    return routeWidths.flatMap(({ from, width: wide }) => [
      { from, mesh: add(new Mesh(ribbonGeometry(lines, wide * 1.6, height), casingMaterial)) },
      { from, mesh: add(new Mesh(ribbonGeometry(lines, wide, height + 0.8), material)) },
    ]);
  }

  // ---- luz
  const ambient = new HemisphereLight();
  const sun = new DirectionalLight();
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.normalBias = 1.2;
  scene.add(ambient, sun, sun.target);
  const sky = new Color();
  const sunDirection = new Vector3(0.4, 0.8, 0.45).normalize();

  // ---- câmera
  let width = 1;
  let height = 1;
  let view: CameraView = { x: 0, z: 0, distance: 1500, ...homeAngle };
  let flight: { from: CameraView; to: CameraView; start: number } | null = null;
  let focus: SceneFocus | null = null;
  // A pessoa mexeu na câmera: mudar o tamanho da tela não a leva de volta.
  let adjusted = false;

  const centers = new Map(
    [...model.poli, ...model.restaurants, sports].map(({ id, center, height: top }) => [
      id,
      { x: center.x, y: top, z: center.y },
    ]),
  );
  // A Química fica a 1 km das outras: na vista da Poli ela espremeria o resto num canto.
  const cluster = model.poli
    .filter(({ center }) => Math.hypot(center.x, center.y) < 700)
    .flatMap(({ parts }) => parts)
    .flatMap(({ shape, height: top }) =>
      shape.outline.map((p): Spot => ({ x: p.x, y: top, z: p.y })),
    );

  function viewOf(target: SceneFocus): CameraView {
    const aspect = width / height;
    // Em cima sobra lugar para as etiquetas dos prédios do fundo.
    const margins: Margins = {
      x: 0.08,
      top: Math.min(0.4, 140 / height),
      bottom: Math.min(0.35, 130 / height),
    };
    if (target.view === 'place') {
      const center = centers.get(target.id);
      if (center) {
        return clampCamera(
          {
            x: center.x,
            z: center.z,
            distance: (target.id === sports.id ? 1300 : 620) * Math.max(1, 0.9 / aspect),
            heading: flight?.to.heading ?? view.heading,
            tilt: 0.66,
          },
          model.bounds,
        );
      }
    }
    if (target.view === 'route' && walkSpots.length) {
      const fitted = fitCamera(walkSpots, homeAngle, aspect, { ...margins, x: 0.2 });
      return { ...fitted, distance: Math.max(500, fitted.distance) };
    }
    if (target.view === 'campus') {
      const corners = model.ground.flatMap((shape) =>
        shape.outline.map((p): Spot => ({ x: p.x, y: 0, z: p.y })),
      );
      // O lado em que o campus, que é comprido, ocupa melhor o formato da tela.
      return [-0.9, -0.7, -0.5, -0.3, -0.1, 0.1, 0.3]
        .map((heading) =>
          fitCamera(corners, { ...wideAngle, heading }, aspect, wideMargins(height)),
        )
        .reduce((best, next) => (next.distance < best.distance ? next : best));
    }
    if (target.view === 'line' && track?.length) {
      const spots = track.runs.flatMap(({ points }) =>
        points.map((p): Spot => ({ x: p.x, y: 0, z: p.y })),
      );
      return fitCamera(spots, wideAngle, aspect, wideMargins(height));
    }
    return fitCamera(cluster, homeAngle, aspect, margins);
  }

  // ---- quadros
  let calm = false;
  let busMoving = false;
  let visible = true;
  let frame = 0;
  let last = 0;
  let disposed = false;
  // Área com sombra da última vez, para só refazer a sombra quando ela mudar.
  let shadowArea = '';

  function invalidate() {
    if (!frame && visible && !disposed) frame = requestAnimationFrame(draw);
  }

  function draw(time: number) {
    frame = 0;
    const seconds = Math.min(0.05, (time - last) / 1000);
    last = time;
    if (flight) {
      const k = calm ? 1 : Math.min(1, Math.max(0, (time - flight.start) / flightMs));
      view = blendCamera(flight.from, flight.to, k);
      if (k === 1) flight = null;
    }
    if (walkStart !== null) {
      const k = calm ? 1 : Math.min(1, Math.max(0, (time - walkStart) / walkMs));
      for (const { mesh } of walk) {
        const { count } = mesh.geometry.getAttribute('position');
        mesh.geometry.setDrawRange(0, Math.ceil((count * k) / 3) * 3);
      }
      if (k === 1) walkStart = null;
    }
    const riding = busMoving && track !== null && track.length > 0;
    if (riding) {
      traveled += seconds * busSpeed;
      moveBus();
    }
    render();
    if (flight || riding || walkStart !== null) invalidate();
  }

  function render() {
    const eye = cameraPosition(view);
    camera.position.set(eye.x, eye.y, eye.z);
    camera.lookAt(view.x, 0, view.z);
    camera.near = view.distance * 0.08;
    camera.far = view.distance * 3 + 3000;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    for (const group of queues.values()) {
      if (group.visible) for (const person of group.children) person.rotation.y = view.heading;
    }
    const range = Math.max(
      ...routeWidths.map(({ from }) => from).filter((from) => view.distance >= from),
    );
    for (const { from, mesh } of [...routes, ...walk]) mesh.visible = from === range;
    // O ônibus e o alfinete também crescem de longe.
    const grown = Math.min(2.6, Math.max(1, view.distance / 1000));
    bus.scale.setScalar(grown);
    pin.scale.setScalar(grown);
    const start = centers.get('origin');
    if (start) start.y = pinHeight * grown;
    updateShadow();
    renderer.render(scene, camera);
    onFrame(anchors());
  }

  // A sombra cobre só o que a câmera olha, em degraus, para não ser refeita a cada quadro.
  function updateShadow() {
    const half = Math.min(1900, 1.35 ** Math.ceil(Math.log(view.distance * 0.75) / Math.log(1.35)));
    const grid = half / 4;
    const x = Math.round(view.x / grid) * grid;
    const z = Math.round(view.z / grid) * grid;
    const area = [half, x, z, ...sunDirection.toArray()].join();
    if (area === shadowArea) return;
    shadowArea = area;
    sun.target.position.set(x, 0, z);
    sun.position.copy(sun.target.position).addScaledVector(sunDirection, 2600);
    sun.target.updateMatrixWorld();
    const shadow = sun.shadow.camera;
    shadow.left = shadow.bottom = -half * 1.25;
    shadow.right = shadow.top = half * 1.25;
    shadow.near = 200;
    shadow.far = 5600;
    shadow.updateProjectionMatrix();
    renderer.shadowMap.needsUpdate = true;
  }

  const point = new Vector3();
  function anchors(): ScreenAnchor[] {
    return [...centers].map(([id, { x, y, z }]) => {
      point.set(x, y, z).project(camera);
      return {
        id,
        x: ((point.x + 1) / 2) * width,
        y: ((1 - point.y) / 2) * height,
        visible: point.z < 1,
      };
    });
  }

  function moveBus() {
    const at = track && positionOn(track, traveled);
    bus.visible = at !== null;
    if (!at) return;
    bus.position.set(at.x, 1.4, at.y);
    bus.rotation.y = at.angle;
  }

  function setView(next: CameraView) {
    flight = null;
    adjusted = true;
    view = clampCamera(next, model.bounds);
    invalidate();
  }

  function flyTo(next: CameraView) {
    flight = { from: view, to: next, start: performance.now() };
    invalidate();
  }

  const raycaster = new Raycaster();
  const pickable = [...poli, ...homes, [sports.id, { meshes: [sportsArea] }] as const].flatMap(
    ([id, { meshes }]) => meshes.map((mesh) => [mesh, id] as const),
  );
  const floor = new Plane(new Vector3(0, 1, 0));
  const idOf = new Map<Object3D, string>(pickable);

  // Prepara os programas da placa de vídeo sem travar a página.
  await renderer.compileAsync(scene, camera);

  return {
    setTime(date, minutes) {
      const { daylight, warmth, direction } = skyAt(date, minutes);
      const mix = (color: Color, night: string, day: string) =>
        color.set(night).lerp(new Color(day), daylight);
      sunDirection.set(direction.x, direction.y, direction.z);
      mix(sky, SceneColors.skyNight, SceneColors.skyDay).lerp(
        new Color(SceneColors.skyWarm),
        warmth * 0.75,
      );
      renderer.setClearColor(sky);
      mix(sun.color, SceneColors.moon, SceneColors.sun).lerp(
        new Color(SceneColors.sunWarm),
        warmth * 0.7,
      );
      sun.intensity = 0.6 + daylight * 1.7;
      mix(ambient.color, SceneColors.ambientNight, SceneColors.ambientDay);
      mix(ambient.groundColor, SceneColors.bounceNight, SceneColors.bounceDay);
      ambient.intensity = 0.95 + daylight * 0.75;
      const dark = 1 - daylight;
      for (const material of wallMaterials) material.emissiveIntensity = dark * 0.95;
      for (const material of roofMaterials) material.emissiveIntensity = dark * 0.3;
      edges.opacity = 0.42 + dark * 0.3;
      lampMaterial.opacity = Math.max(0, dark * 1.4 - 0.4);
      lamps.visible = lampMaterial.opacity > 0;
      invalidate();
    },

    setRestaurants(states) {
      for (const [id, home] of homes) {
        const state = states.get(id) ?? 'unknown';
        home.wear(state);
        const queue = queues.get(id);
        if (queue) queue.visible = state === 'open';
      }
      invalidate();
    },

    setLine(line) {
      track =
        line &&
        trackInside(
          line.segments.map((s) => s.map(project)),
          model.inside,
        );
      traveled = 0;
      if (line && track) {
        routeMaterial.color.set(line.color);
        busPaint.color.set(line.color);
      }
      const lines = track?.runs.map((run) => run.points) ?? [];
      routes = redraw(routes, lines, 1.4, routeMaterial);
      // A linha chega do banco depois da cena: só agora dá para enquadrar o trajeto.
      if (focus?.view === 'line' && !adjusted) flyTo(viewOf(focus));
      moveBus();
      invalidate();
    },

    setRoute(route) {
      const points = route?.points.map(project) ?? [];
      walk = redraw(walk, points.length ? [inSteps(points)] : [], 2.6, walkMaterial);
      walkStart = points.length ? performance.now() : null;
      walkSpots = points.map((p) => ({ x: p.x, y: 0, z: p.y }));
      pin.visible = points.length > 0;
      centers.delete('origin');
      if (points.length) {
        pin.position.set(points[0].x, 1, points[0].y);
        centers.set('origin', { ...walkSpots[0] });
      }
      invalidate();
    },

    setBusMoving(moving) {
      busMoving = moving;
      invalidate();
    },

    setCalm(next) {
      calm = next;
    },

    setFocus(next) {
      const first = focus === null;
      focus = next;
      const chosen = 'id' in next ? next.id : null;
      for (const [id, building] of poli) building.wear(id === chosen ? 'selected' : 'poli');
      const ground = chosen === sports.id ? SceneColors.selectedWindow : SceneColors.sports;
      sportsGround.color.set(ground);
      sportsGround.emissive.set(ground);
      adjusted = false;
      if (first) {
        view = viewOf(next);
        invalidate();
      } else flyTo(viewOf(next));
    },

    rotate(radians, tilt = 0) {
      const next = { ...view, heading: view.heading + radians, tilt: view.tilt + tilt };
      setView(next);
    },

    pan(dx, dy) {
      setView(panCamera(view, dx, dy, height));
    },

    zoom(factor, animated = false) {
      const from = animated && flight ? flight.to : view;
      const next = clampCamera({ ...from, distance: from.distance * factor }, model.bounds);
      if (animated) {
        adjusted = true;
        flyTo(next);
      } else setView(next);
    },

    pick(x, y) {
      raycaster.setFromCamera(new Vector2((x / width) * 2 - 1, 1 - (y / height) * 2), camera);
      const hit = raycaster.intersectObjects([...idOf.keys()], false)[0];
      if (hit) return idOf.get(hit.object) ?? null;
      const spot = raycaster.ray.intersectPlane(floor, new Vector3());
      return spot && unproject({ x: spot.x, y: spot.z });
    },

    resize(nextWidth, nextHeight) {
      if (!nextWidth || !nextHeight) return;
      width = nextWidth;
      height = nextHeight;
      renderer.setPixelRatio(slow ? 1 : Math.min(window.devicePixelRatio, 2));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      if (focus && !adjusted) {
        flight = null;
        view = viewOf(focus);
      }
      invalidate();
    },

    setVisible(next) {
      visible = next;
      if (visible) invalidate();
      else {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    },

    invalidate,

    dispose() {
      disposed = true;
      cancelAnimationFrame(frame);
      scene.traverse((object) => {
        if (object instanceof Mesh || object instanceof LineSegments || object instanceof Points) {
          object.geometry.dispose();
          for (const material of [object.material].flat() as Material[]) material.dispose();
        }
        if (object instanceof InstancedMesh) object.dispose();
      });
      sun.dispose();
      for (const texture of textures) texture.dispose();
      renderer.dispose();
      // Devolve o contexto na hora: o navegador só deixa alguns abertos ao mesmo tempo.
      renderer.forceContextLoss();
    },
  };
}

const wideMargins = (height: number): Margins => ({
  x: 0.1,
  top: Math.min(0.3, 90 / height),
  bottom: Math.min(0.35, 130 / height),
});

// Um ponto de luz que se apaga para as bordas.
function glowTexture() {
  const size = 32;
  const data = new Uint8Array(size * size * 4).fill(255);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const radius = Math.hypot(x - size / 2 + 0.5, y - size / 2 + 0.5) / (size / 2);
      data[(y * size + x) * 4 + 3] = 255 * Math.max(0, 1 - radius) ** 2;
    }
  }
  const texture = new DataTexture(data, size, size);
  texture.colorSpace = SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}
