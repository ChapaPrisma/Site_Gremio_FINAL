// Gera src/data/campus-map.json, o desenho do mapa da Cidade Universitária usado por
// src/components/campus-map.tsx: o contorno do campus, a água, as ruas, os caminhos a pé e os
// prédios (com os da Poli à parte), até o Metrô Butantã, e o CEPEUSP com as quadras e piscinas.
//
// Uso: node scripts/campus-map/build.mjs
//
// 1. Baixa os dados do OpenStreetMap pela API Overpass (servidores públicos; se um estiver cheio,
//    tenta o próximo e depois espera).
// 2. Projeta tudo em metros a partir do Biênio (x para leste, y para o sul, como no SVG),
//    simplifica (Douglas-Peucker) e recorta no retângulo REGION.
//    O ponto em que duas vias se encontram nunca é simplificado: é por ele que a rota a pé
//    (src/lib/campus-routes.ts) passa de uma para a outra.
// 3. Grava cada camada como um único caminho SVG (atributo `d`): a tela desenha poucos elementos,
//    o que mantém o mapa leve no celular.
//
// Licença: os dados são © colaboradores do OpenStreetMap, sob a Open Database License (ODbL) 1.0
// (https://opendatacommons.org/licenses/odbl/1-0/). O arquivo gerado é uma base de dados derivada
// do OpenStreetMap e segue a mesma licença: quem o reaproveitar mantém o crédito e a licença. O mapa
// na tela tem de mostrar a atribuição.
// Rode de novo quando o campus mudar (prédio novo, rua nova) e confira o mapa na tela.
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const OUTPUT = join(
  dirname(fileURLToPath(import.meta.url)),
  '..',
  '..',
  'src',
  'data',
  'campus-map.json',
);
const SERVERS = [
  'https://overpass-api.de/api/interpreter',
  'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
  'https://overpass.private.coffee/api/interpreter',
];

// Origem das coordenadas: o Biênio (o mesmo ponto do site antigo).
const ORIGIN = [-23.5566899, -46.7326809];
// O retângulo desenhado: o campus inteiro e o caminho até o Metrô Butantã.
const REGION = { south: -23.577, west: -46.746, north: -23.548, east: -46.7035 };
// O campus no OpenStreetMap ("Universidade de São Paulo - Cidade Universitária Armando de Salles Oliveira").
const CAMPUS_RELATION = 20199272;
// Prédios da Poli (ids do OpenStreetMap, os mesmos do site antigo), desenhados em destaque.
const POLI_BUILDINGS = [
  'way/147219057', // Biênio
  'way/147219056', // Anfiteatros do Biênio
  'way/147219058', // Engenharia de Produção
  'way/158960183', // Edifício Paula Souza (Civil e Ambiental)
  'way/158960184', // Engenharia Elétrica
  'relation/2062864', // Mecânica, Mecatrônica e Naval
  'relation/2062859', // Minas e Petróleo
  'way/158960185', // Metalúrgica, Materiais e Nuclear
  'relation/6029676', // Semi-Industrial (Engenharia Química)
];
// Centro de Práticas Esportivas da USP.
const CEPEUSP = 153495125;
const MAJOR_ROADS =
  'motorway|trunk|primary|secondary|tertiary|motorway_link|trunk_link|primary_link|secondary_link|tertiary_link';
const STREETS = 'residential|unclassified|living_street|pedestrian|service';
const FOOTPATHS = 'footway|path|steps|cycleway|track';

const bbox = `${REGION.south},${REGION.west},${REGION.north},${REGION.east}`;
const QUERY = `[out:json][timeout:180];
rel(${CAMPUS_RELATION})->.campus;
.campus map_to_area->.usp;
(
  .campus;
  way["natural"="water"](${bbox});
  relation["natural"="water"](${bbox});
  way["waterway"="riverbank"](${bbox});
  way["highway"~"^(${MAJOR_ROADS}|${STREETS})$"](${bbox});
  way["highway"~"^(${FOOTPATHS})$"](area.usp);
  way["building"](area.usp);
  relation["building"](area.usp);
  way(${CEPEUSP});
  way["leisure"~"^(pitch|swimming_pool|track)$"](area.usp);
  relation["leisure"="track"](area.usp);
);
out geom;`;

async function overpass() {
  for (let attempt = 0; attempt < 4; attempt++) {
    for (const url of SERVERS) {
      try {
        const response = await fetch(url, {
          method: 'POST',
          body: new URLSearchParams({ data: QUERY }),
          headers: { 'User-Agent': 'campus-map-build/1.0' },
          signal: AbortSignal.timeout(240_000),
        });
        const text = await response.text();
        // Servidor cheio responde com erro ou com HTML; consulta interrompida vem com `remark`.
        const json = response.ok && text.startsWith('{') ? JSON.parse(text) : null;
        if (json && !json.remark) return json.elements;
        console.error(`  ${url}: ${json?.remark ?? response.status}`);
      } catch (error) {
        console.error(`  ${url}: ${error.message}`);
      }
    }
    await new Promise((resolve) => setTimeout(resolve, 20_000 * (attempt + 1)));
  }
  throw new Error('Overpass indisponível; tente mais tarde.');
}

const cosLat = Math.cos((ORIGIN[0] * Math.PI) / 180);
const project = ({ lat, lon }) => [(lon - ORIGIN[1]) * 111320 * cosLat, (ORIGIN[0] - lat) * 110540];
const [minX, minY] = project({ lat: REGION.north, lon: REGION.west });
const [maxX, maxY] = project({ lat: REGION.south, lon: REGION.east });
const inside = ([x, y]) => x >= minX && x <= maxX && y >= minY && y <= maxY;

/** Douglas-Peucker: tira os pontos que mudam o desenho menos que `tolerance` metros. */
function simplify(points, tolerance) {
  if (points.length < 3) return points;
  const [x1, y1] = points[0];
  const [x2, y2] = points[points.length - 1];
  const length = Math.hypot(x2 - x1, y2 - y1) || 1e-9;
  let worst = 0;
  let index = 0;
  for (let i = 1; i < points.length - 1; i++) {
    const [x, y] = points[i];
    const distance = Math.abs((x2 - x1) * (y1 - y) - (x1 - x) * (y2 - y1)) / length;
    if (distance > worst) [worst, index] = [distance, i];
  }
  if (worst < tolerance) return [points[0], points[points.length - 1]];
  return [
    ...simplify(points.slice(0, index + 1), tolerance).slice(0, -1),
    ...simplify(points.slice(index), tolerance),
  ];
}

/** Simplifica um anel fechado: parte em duas metades no ponto mais longe do primeiro. */
function simplifyRing(ring, tolerance) {
  const [x0, y0] = ring[0];
  let far = 0;
  ring.forEach(([x, y], i) => {
    if (Math.hypot(x - x0, y - y0) > Math.hypot(ring[far][0] - x0, ring[far][1] - y0)) far = i;
  });
  const first = simplify(ring.slice(0, far + 1), tolerance);
  const second = simplify(ring.slice(far), tolerance);
  return [...first.slice(0, -1), ...second.slice(0, -1)];
}

/** Os pedaços de uma linha que ficam dentro do retângulo. */
function clipLine(points) {
  const pieces = [];
  let current = [];
  for (const point of points) {
    if (inside(point)) current.push(point);
    else {
      if (current.length > 1) pieces.push(current);
      current = [];
    }
  }
  if (current.length > 1) pieces.push(current);
  return pieces;
}

/** Sutherland-Hodgman: recorta um polígono no retângulo, um lado de cada vez. */
function clipPolygon(points) {
  const edges = [
    [(p) => p[0] >= minX, (a, b) => cut(a, b, 0, minX)],
    [(p) => p[0] <= maxX, (a, b) => cut(a, b, 0, maxX)],
    [(p) => p[1] >= minY, (a, b) => cut(a, b, 1, minY)],
    [(p) => p[1] <= maxY, (a, b) => cut(a, b, 1, maxY)],
  ];
  let result = points;
  for (const [keep, intersect] of edges) {
    const next = [];
    for (let i = 0; i < result.length; i++) {
      const a = result[(i + result.length - 1) % result.length];
      const b = result[i];
      if (keep(b)) {
        if (!keep(a)) next.push(intersect(a, b));
        next.push(b);
      } else if (keep(a)) next.push(intersect(a, b));
    }
    result = next;
    if (result.length < 3) return [];
  }
  return result;
}

function cut(a, b, axis, value) {
  const t = (value - a[axis]) / (b[axis] - a[axis]);
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}

/** Junta os trechos (ways) de uma relação em anéis fechados. */
function joinRings(segments) {
  const rings = [];
  const pending = segments.filter((s) => s.length > 1).map((s) => [...s]);
  const same = (p, q) => p[0] === q[0] && p[1] === q[1];
  while (pending.length) {
    let ring = pending.shift();
    let grew = true;
    while (!same(ring[0], ring[ring.length - 1]) && grew) {
      grew = false;
      for (let i = 0; i < pending.length; i++) {
        const s = pending[i];
        if (same(s[0], ring[ring.length - 1])) ring = [...ring, ...s.slice(1)];
        else if (same(s[s.length - 1], ring[ring.length - 1]))
          ring = [...ring, ...[...s].reverse().slice(1)];
        else if (same(s[s.length - 1], ring[0])) ring = [...s.slice(0, -1), ...ring];
        else if (same(s[0], ring[0])) ring = [...[...s].reverse().slice(0, -1), ...ring];
        else continue;
        pending.splice(i, 1);
        grew = true;
        break;
      }
    }
    rings.push(ring);
  }
  return rings;
}

/** Os anéis de um prédio, lago ou do campus, já projetados. */
function rings(element) {
  if (element.type === 'way') return [element.geometry.map(project)];
  const members = (role) =>
    element.members
      .filter((m) => m.type === 'way' && m.role === role && m.geometry)
      .map((m) => m.geometry.map((g) => [g.lat, g.lon]));
  const toPoints = (ring) => ring.map(([lat, lon]) => project({ lat, lon }));
  return [...joinRings(members('outer')), ...joinRings(members('inner'))].map(toPoints);
}

/** Caminho SVG com coordenadas relativas, arredondadas ao metro. */
function pathData(shapes, closed) {
  let d = '';
  for (const shape of shapes) {
    let [px, py] = [Math.round(shape[0][0]), Math.round(shape[0][1])];
    let part = `M${px} ${py}`;
    for (const [x, y] of shape.slice(1)) {
      const [rx, ry] = [Math.round(x), Math.round(y)];
      if (rx === px && ry === py) continue;
      part += `l${rx - px} ${ry - py}`;
      [px, py] = [rx, ry];
    }
    d += closed ? `${part}z` : part;
  }
  return d.replace(/ -/g, '-');
}

function polygons(elements, tolerance) {
  const shapes = [];
  for (const element of elements) {
    for (const ring of rings(element)) {
      if (ring.length < 4) continue;
      const clipped = clipPolygon(simplifyRing(ring, tolerance));
      if (clipped.length >= 3) shapes.push(clipped);
    }
  }
  return pathData(shapes, true);
}

/** Simplifica cada via entre um cruzamento e outro. `junctions`: os nós com mais de uma via. */
function lines(elements, tolerance, junctions) {
  const shapes = elements.flatMap((e) => {
    const points = e.geometry.map(project);
    const kept = [points[0]];
    let from = 0;
    for (let i = 1; i < points.length; i++) {
      if (i < points.length - 1 && !junctions.has(e.nodes[i])) continue;
      kept.push(...simplify(points.slice(from, i + 1), tolerance).slice(1));
      from = i;
    }
    return clipLine(kept);
  });
  return pathData(shapes, false);
}

/** Os nós por onde passa mais de uma via. */
function junctionsOf(ways) {
  const seen = new Set();
  const shared = new Set();
  for (const way of ways) {
    for (const node of new Set(way.nodes)) (seen.has(node) ? shared : seen).add(node);
  }
  return shared;
}

// Por onde não se passa a pé: a via é desenhada, mas a rota não a usa.
const closedToWalkers = (e) =>
  ['no', 'private'].includes(e.tags.foot) ||
  (['no', 'private'].includes(e.tags.access) && !e.tags.foot) ||
  /^(motorway|trunk)/.test(e.tags.highway);

async function main() {
  console.log('Baixando do OpenStreetMap...');
  const elements = await overpass();
  const tag = (e, key) => e.tags?.[key] ?? '';
  const id = (e) => `${e.type}/${e.id}`;
  const poli = new Set(POLI_BUILDINGS);
  const highway = (pattern) =>
    elements.filter(
      (e) => e.type === 'way' && new RegExp(`^(${pattern})$`).test(tag(e, 'highway')),
    );
  const buildings = elements.filter((e) => tag(e, 'building'));
  const ways = highway(`${MAJOR_ROADS}|${STREETS}|${FOOTPATHS}`);
  const junctions = junctionsOf(ways);
  const cepeusp = elements.find((e) => e.type === 'way' && e.id === CEPEUSP);
  const leisure = (kind) => elements.filter((e) => tag(e, 'leisure') === kind && e.id !== CEPEUSP);
  const water = elements.filter(
    (e) => tag(e, 'natural') === 'water' || tag(e, 'waterway') === 'riverbank',
  );

  const data = {
    source:
      '© colaboradores do OpenStreetMap (https://www.openstreetmap.org/copyright), licença ODbL (https://opendatacommons.org/licenses/odbl/1-0/)',
    license:
      'Este arquivo é uma base de dados derivada do OpenStreetMap e segue a Open Database License (ODbL) 1.0: quem o reaproveitar precisa manter o crédito acima e distribuir o arquivo, ou o que derivar dele, sob a mesma licença.',
    generatedOn: new Date().toISOString().slice(0, 10),
    origin: ORIGIN,
    // O retângulo em latitude e longitude; scripts/circulares/gtfs.mjs recorta os trajetos nele.
    region: REGION,
    bounds: {
      minX: Math.round(minX),
      minY: Math.round(minY),
      maxX: Math.round(maxX),
      maxY: Math.round(maxY),
    },
    layers: {
      campus: polygons(
        elements.filter((e) => e.type === 'relation' && e.id === CAMPUS_RELATION),
        2,
      ),
      water: polygons(water, 2),
      majorRoads: lines(highway(MAJOR_ROADS), 2, junctions),
      streets: lines(highway(STREETS), 2, junctions),
      footpaths: lines(highway(FOOTPATHS), 1.5, junctions),
      closed: lines(ways.filter(closedToWalkers), 2, junctions),
      cepeusp: polygons([cepeusp], 1.5),
      courts: polygons(leisure('pitch'), 1),
      tracks: polygons(leisure('track'), 1),
      pools: polygons(leisure('swimming_pool'), 0.7),
      buildings: polygons(
        buildings.filter((e) => !poli.has(id(e))),
        0.7,
      ),
      poliBuildings: polygons(
        buildings.filter((e) => poli.has(id(e))),
        0.7,
      ),
    },
  };
  const missing = POLI_BUILDINGS.filter((p) => !buildings.some((e) => id(e) === p));
  if (missing.length)
    console.warn('Prédios da Poli que sumiram do OpenStreetMap:', missing.join(', '));
  writeFileSync(OUTPUT, `${JSON.stringify(data)}\n`);
  const sizes = Object.entries(data.layers).map(
    ([k, v]) => `${k} ${Math.round(v.length / 1024)} KB`,
  );
  console.log(`${OUTPUT}\n  ${sizes.join(', ')}`);
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
