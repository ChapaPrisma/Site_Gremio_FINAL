// Gera o SQL que atualiza o trajeto e as paradas das linhas de ônibus que entram na Cidade
// Universitária (coluna `directions` de public.bus_lines), a partir do GTFS oficial da SPTrans.
// O GTFS é o arquivo de dados abertos da área de desenvolvedores da SPTrans, espelhado sem
// cadastro pelo Mobility Database.
//
// Uso:
//   node scripts/circulares/gtfs.mjs > circulares.sql            baixa o GTFS mais recente
//   node scripts/circulares/gtfs.mjs caminho/gtfs.zip > circulares.sql
//
// O SQL só atualiza linhas que já existem na tabela. Os textos (nome, dias, horário, intervalo,
// resumo) são escritos à mão; o script imprime no terminal o que o GTFS diz do horário e do
// intervalo de cada linha, para conferir com eles. Revise no começo de cada semestre: a SPTrans
// muda linhas e horários. Passo a passo em docs/backend.md (seção Circulares).
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { inflateRawSync } from 'node:zlib';

const GTFS_URL = 'https://files.mobilitydatabase.org/mdb-8/latest.zip';
// As linhas acompanhadas: os mesmos ids de public.bus_lines (route_id do GTFS).
const LINES = [
  '8084-10',
  '8082-10',
  '8083-10',
  '8085-10',
  '8012-10',
  '8022-10',
  '177H-10',
  '701U-10',
  '702U-10',
];
// O mapa só desenha este retângulo (o campus e o caminho até o Metrô Butantã): as linhas longas
// aparecem só nesse trecho. Ele vem do arquivo do mapa, gerado por scripts/campus-map/build.mjs.
const mapFile = join(
  dirname(fileURLToPath(import.meta.url)),
  '..',
  '..',
  'src',
  'data',
  'campus-map.json',
);
const REGION = JSON.parse(readFileSync(mapFile, 'utf8')).region;
const DAYS = {
  U__: 'Segunda a sexta',
  US_: 'Segunda a sábado',
  USD: 'Todos os dias',
  _SD: 'Sábados e domingos',
  __D: 'Domingos',
  _S_: 'Sábados',
};

/** Lê um .zip sem biblioteca: o diretório central diz onde está cada arquivo. Não lê ZIP64. */
function unzip(buffer) {
  let end = buffer.length - 22;
  while (end >= 0 && buffer.readUInt32LE(end) !== 0x06054b50) end--;
  if (end < 0) throw new Error('não é um arquivo .zip');
  const count = buffer.readUInt16LE(end + 10);
  let offset = buffer.readUInt32LE(end + 16);
  const files = new Map();
  for (let i = 0; i < count; i++) {
    const method = buffer.readUInt16LE(offset + 10);
    const size = buffer.readUInt32LE(offset + 20);
    const nameLength = buffer.readUInt16LE(offset + 28);
    const extraLength = buffer.readUInt16LE(offset + 30);
    const commentLength = buffer.readUInt16LE(offset + 32);
    const local = buffer.readUInt32LE(offset + 42);
    const name = buffer.toString('utf8', offset + 46, offset + 46 + nameLength);
    if (size === 0xffffffff || local === 0xffffffff)
      throw new Error(`${name} está em ZIP64, que este leitor não abre`);
    files.set(name, () => {
      const start = local + 30 + buffer.readUInt16LE(local + 26) + buffer.readUInt16LE(local + 28);
      const data = buffer.subarray(start, start + size);
      return (method === 8 ? inflateRawSync(data) : data).toString('utf8');
    });
    offset += 46 + nameLength + extraLength + commentLength;
  }
  return files;
}

/** Linhas de um CSV do GTFS como objetos. Aceita campos entre aspas (nomes com vírgula). */
function* table(files, name, filter = () => true) {
  const read = files.get(name);
  if (!read) throw new Error(`o GTFS não tem ${name}`);
  const lines = read().replace(/^﻿/, '').split(/\r?\n/);
  const header = parseCsvLine(lines[0]);
  for (const line of lines.slice(1)) {
    if (!line) continue;
    const values = parseCsvLine(line);
    const row = Object.fromEntries(header.map((key, i) => [key, values[i] ?? '']));
    if (filter(row)) yield row;
  }
}

function parseCsvLine(line) {
  const values = [];
  let value = '';
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (quoted) {
      if (c === '"' && line[i + 1] === '"') ((value += '"'), i++);
      else if (c === '"') quoted = false;
      else value += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') (values.push(value), (value = ''));
    else value += c;
  }
  values.push(value);
  return values;
}

const inside = ([lat, lon]) =>
  lat >= REGION.south && lat <= REGION.north && lon >= REGION.west && lon <= REGION.east;

/** Os pedaços do trajeto que ficam dentro do mapa. */
function clip(points) {
  const pieces = [];
  let current = [];
  for (const p of points) {
    if (inside(p)) current.push(p);
    else {
      if (current.length > 1) pieces.push(current);
      current = [];
    }
  }
  if (current.length > 1) pieces.push(current);
  return pieces;
}

/** Douglas-Peucker com tolerância de uns 4 m: o trajeto fica leve sem mudar o desenho. */
function simplify(points, tolerance = 0.00004) {
  if (points.length < 3) return points;
  const [a, b] = [points[0], points[points.length - 1]];
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const length = Math.hypot(dx, dy) || 1e-12;
  let worst = 0;
  let index = 0;
  for (let i = 1; i < points.length - 1; i++) {
    const distance = Math.abs(dy * (points[i][0] - a[0]) - dx * (points[i][1] - a[1])) / length;
    if (distance > worst) [worst, index] = [distance, i];
  }
  if (worst <= tolerance) return [a, b];
  return [
    ...simplify(points.slice(0, index + 1), tolerance).slice(0, -1),
    ...simplify(points.slice(index), tolerance),
  ];
}

/** A SPTrans escreve tudo com inicial maiúscula ("Economia E Administração", "Cptm"). */
function tidy(name) {
  let result = name.split(/\s+/).join(' ');
  const fixes = [
    [' E ', ' e '],
    [' De ', ' de '],
    [' Do ', ' do '],
    [' Da ', ' da '],
    [' Dos ', ' dos '],
    [' Das ', ' das '],
    ['Cptm', 'CPTM'],
    ['Usp', 'USP'],
    ['Seade Etec', 'Seade/Etec'],
    ['(cidade', '(Cidade'],
    [' Ii', ' II'],
  ];
  for (const [from, to] of fixes) result = result.split(from).join(to);
  return result;
}

/** Janelas de hora em hora do frequencies.txt: início e fim do serviço, pulando o maior buraco do dia. */
function serviceHours(windows) {
  const hours = [...new Set(windows.map((w) => Number(w.start_time.slice(0, 2)) % 24))].sort(
    (a, b) => a - b,
  );
  if (hours.length === 24) return '24 horas';
  let gap = -1;
  let at = 0;
  hours.forEach((h, i) => {
    const size = (hours[(i + 1) % hours.length] - h + 24) % 24 || 24;
    if (size > gap) [gap, at] = [size, i];
  });
  return `${hours[(at + 1) % hours.length]}h às ${(hours[at] + 1) % 24}h`;
}

const round = (n) => Math.round(Number(n) * 1e5) / 1e5;
const sqlText = (s) => `'${s.replace(/'/g, "''")}'`;

async function main() {
  const source = process.argv[2]
    ? readFileSync(process.argv[2])
    : Buffer.from(
        await (
          await fetch(GTFS_URL, { headers: { 'User-Agent': 'site-gremio-poli/1.0 (circulares)' } })
        ).arrayBuffer(),
      );
  const files = unzip(source);
  const wanted = new Set(LINES);
  const trips = [...table(files, 'trips.txt', (t) => wanted.has(t.route_id))];
  const tripIds = new Set(trips.map((t) => t.trip_id));
  const shapeIds = new Set(trips.map((t) => t.shape_id));

  const shapes = new Map();
  for (const p of table(files, 'shapes.txt', (p) => shapeIds.has(p.shape_id))) {
    if (!shapes.has(p.shape_id)) shapes.set(p.shape_id, []);
    shapes
      .get(p.shape_id)
      .push([Number(p.shape_pt_sequence), round(p.shape_pt_lat), round(p.shape_pt_lon)]);
  }
  const stopTimes = new Map();
  for (const s of table(files, 'stop_times.txt', (s) => tripIds.has(s.trip_id))) {
    if (!stopTimes.has(s.trip_id)) stopTimes.set(s.trip_id, []);
    stopTimes.get(s.trip_id).push([Number(s.stop_sequence), s.stop_id]);
  }
  const stopIds = new Set([...stopTimes.values()].flatMap((list) => list.map(([, id]) => id)));
  const stops = new Map(
    [...table(files, 'stops.txt', (s) => stopIds.has(s.stop_id))].map((s) => [s.stop_id, s]),
  );
  const frequencies = new Map();
  for (const f of table(files, 'frequencies.txt', (f) => tripIds.has(f.trip_id))) {
    if (!frequencies.has(f.trip_id)) frequencies.set(f.trip_id, []);
    frequencies.get(f.trip_id).push(f);
  }
  const calendar = [...table(files, 'calendar.txt')];
  const validUntil = calendar
    .map((c) => c.end_date)
    .sort()
    .at(-1);

  const directions = new Map();
  const schedules = new Map();
  for (const trip of trips) {
    const shape = (shapes.get(trip.shape_id) ?? [])
      .sort((a, b) => a[0] - b[0])
      .map(([, lat, lon]) => [lat, lon]);
    const tripStops = (stopTimes.get(trip.trip_id) ?? [])
      .sort((a, b) => a[0] - b[0])
      .map(([, id]) => stops.get(id))
      .map((s) => ({ name: tidy(s.stop_name), lat: round(s.stop_lat), lon: round(s.stop_lon) }))
      .filter((s) => inside([s.lat, s.lon]));
    if (!directions.has(trip.route_id)) directions.set(trip.route_id, []);
    directions.get(trip.route_id).push({
      headsign: tidy(trip.trip_headsign),
      segments: clip(shape).map((piece) => simplify(piece)),
      stops: tripStops,
    });
    const windows = frequencies.get(trip.trip_id) ?? [];
    if (windows.length) {
      if (!schedules.has(trip.route_id))
        schedules.set(trip.route_id, { service: trip.service_id, windows: [] });
      schedules.get(trip.route_id).windows.push(...windows);
    }
  }

  // O que o GTFS diz do horário, para conferir com os textos da tabela. O GTFS traz um só
  // calendário por linha. Nas 8012 e 8022 ele diz "todos os dias, 1h às 4h", de hora em hora; o site
  // antigo dizia fins de semana e feriados, quase o dia todo. A tabela usa o GTFS, com [A CONFERIR].
  console.error(`GTFS válido até ${validUntil}.`);
  for (const line of LINES) {
    const s = schedules.get(line);
    const day = s
      ? s.windows
          .filter(
            (w) => Number(w.start_time.slice(0, 2)) >= 7 && Number(w.start_time.slice(0, 2)) <= 19,
          )
          .map((w) => Math.round(Number(w.headway_secs) / 60))
      : [];
    const summary = s
      ? `${DAYS[s.service] ?? s.service}, ${serviceHours(s.windows)}${day.length ? `, a cada ${Math.min(...day)} a ${Math.max(...day)} min das 7h às 20h` : ''}`
      : 'sem horário';
    const sizes = (directions.get(line) ?? []).map(
      (d) => `${d.headsign}: ${d.stops.length} paradas`,
    );
    console.error(`  ${line}: ${summary}. ${sizes.join('; ') || 'NÃO ESTÁ NO GTFS'}`);
  }

  const today = new Date().toISOString().slice(0, 10);
  const valid = `${validUntil.slice(0, 4)}-${validUntil.slice(4, 6)}-${validUntil.slice(6, 8)}`;
  console.log(
    `-- Trajetos e paradas do GTFS da SPTrans, gerados por scripts/circulares/gtfs.mjs em ${today}.`,
  );
  for (const line of LINES) {
    if (!directions.has(line)) continue;
    console.log(
      `update public.bus_lines set directions = ${sqlText(JSON.stringify(directions.get(line)))}::jsonb, gtfs_generated_on = '${today}', gtfs_valid_until = '${valid}' where id = '${line}';`,
    );
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
