// Lógica da tela Salas e grade que não depende de banco nem de tela: o estado de cada sala num
// horário, as turmas com a sala de cada aula, a busca de disciplinas, a "Minha grade" (o link
// para compartilhar e o arquivo .ics). Testada em e2e/rooms.spec.ts. Os dados vêm de
// src/lib/rooms.ts; o montador de grade fica em src/lib/schedule-builder.ts.
//
// Horários são minutos desde a meia-noite, no horário de São Paulo. Dias da semana: 0 é segunda.

import { addDays, foldIcsLine, icsText } from './calendar';
import { periodOf, withoutAccents, type Period, type Slot } from './schedule-builder';

export type Room = {
  id: number;
  building: string;
  name: string;
  capacity: number | null;
  floor: number | null;
  accessible: boolean;
};

export type OccupationKind = 'class' | 'exam' | 'meeting' | 'event';

export type Occupation = {
  roomId: number;
  // O dia ("2027-03-10").
  date: string;
  startsMin: number;
  endsMin: number;
  kind: OccupationKind;
  subjectCode: string | null;
  classCode: string | null;
};

// A sala de uma aula semanal, segundo o USPolis (public.class_rooms).
export type ClassRoom = {
  subjectCode: string;
  classCode: string;
  subjectName: string | null;
  weekDay: number;
  startsMin: number;
  endsMin: number;
  roomId: number | null;
};

// Uma turma como o JupiterWeb publica (public.class_sections). O nome da disciplina vem de
// public.disciplines.
export type SectionRow = {
  subjectCode: string;
  code: string;
  kind: string | null;
  theoryCode: string | null;
  schedule: Slot[];
  seats: number | null;
  enrolled: number | null;
  seatGroups: [string, number, number][];
  // Primeiro e último dia de aula ("2027-03-01"), quando o JupiterWeb publica.
  startsOn: string | null;
  endsOn: string | null;
};

export type Meeting = { day: number; start: number; end: number; roomId: number | null };

// Uma turma com a sala de cada aula: o JupiterWeb dá todas as turmas, horários e vagas; o USPolis,
// a sala. Turma que só o USPolis tem entra também, sem vagas.
export type ClassSection = {
  subjectCode: string;
  code: string;
  kind: string | null;
  theoryCode: string | null;
  seats: number | null;
  enrolled: number | null;
  groups: string[];
  meetings: Meeting[];
  startsOn: string | null;
  endsOn: string | null;
};

export type Subject = { code: string; name: string; sections: ClassSection[] };

export const weekdayNames = ['segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado', 'domingo'];
export const weekdayShort = ['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom'];

// "7h30", "14h".
export function formatTime(minute: number): string {
  const hours = Math.floor(minute / 60);
  const minutes = minute % 60;
  return minutes ? `${hours}h${String(minutes).padStart(2, '0')}` : `${hours}h`;
}

// Minutos desde a meia-noite em São Paulo, qualquer que seja o fuso do aparelho.
export function minuteInSaoPaulo(now = new Date()): number {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'America/Sao_Paulo',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now);
  const value = (type: string) => Number(parts.find((part) => part.type === type)?.value ?? 0);
  return value('hour') * 60 + value('minute');
}

// ---------- Salas livres ----------

// Minutos entre dois instantes (em milissegundos) contados só das 6h à meia-noite de São Paulo,
// quando a busca no USPolis roda (de hora em hora). Serve ao aviso "O USPolis não responde desde":
// a pausa da madrugada não conta como atraso. São Paulo está em UTC-3 o ano todo.
export function syncMinutesBetween(from: number, to: number): number {
  const day = 24 * 60 * 60_000;
  const offset = 3 * 60 * 60_000;
  const start = from - offset;
  const end = to - offset;
  let total = 0;
  for (let midnight = Math.floor(start / day) * day; midnight < end; midnight += day) {
    const overlap = Math.min(end, midnight + day) - Math.max(start, midnight + 6 * 60 * 60_000);
    if (overlap > 0) total += overlap;
  }
  return total / 60_000;
}

export type RoomStatus =
  { free: true; until: number | null } | { free: false; until: number; occupation: Occupation };

// O estado de uma sala num minuto, pelas ocupações dela no dia. Ocupações encadeadas contam como
// uma só: "ocupada até" é quando a sala fica livre de fato.
export function roomStatus(occupations: Occupation[], minute: number): RoomStatus {
  const current = occupations.find((item) => item.startsMin <= minute && minute < item.endsMin);
  if (current) {
    let until = current.endsMin;
    let extended = true;
    while (extended) {
      extended = false;
      for (const item of occupations) {
        if (item.startsMin <= until && item.endsMin > until) {
          until = item.endsMin;
          extended = true;
        }
      }
    }
    return { free: false, until, occupation: current };
  }
  const next = occupations
    .filter((item) => item.startsMin > minute)
    .sort((a, b) => a.startsMin - b.startsMin)[0];
  return { free: true, until: next ? next.startsMin : null };
}

export type BuildingRooms = {
  building: string;
  total: number;
  rooms: { room: Room; status: RoomStatus }[];
};

// As ocupações de um dia, por sala.
export function occupationsByRoom(
  occupations: Occupation[],
  date: string,
): Map<number, Occupation[]> {
  const byRoom = new Map<number, Occupation[]>();
  for (const item of occupations) {
    if (item.date !== date) continue;
    const list = byRoom.get(item.roomId);
    if (list) list.push(item);
    else byRoom.set(item.roomId, [item]);
  }
  return byRoom;
}

// O dia de aulas: das 7h às 23h, como no USPolis.
export const dayStart = 7 * 60;
export const dayEnd = 23 * 60;
export const curveStep = 30;

// Quantas salas estão livres a cada meia hora do dia: a curva da abertura.
export function freeCurve(rooms: Room[], byRoom: Map<number, Occupation[]>): number[] {
  const points: number[] = [];
  for (let minute = dayStart; minute < dayEnd; minute += curveStep) {
    points.push(rooms.filter((room) => roomStatus(byRoom.get(room.id) ?? [], minute).free).length);
  }
  return points;
}

export type RoomFilter = { building: string | null; minCapacity: number; accessible: boolean };

// As salas de verdade que passam nos filtros. Sala sem capacidade publicada só aparece quando a
// pessoa não pede um tamanho.
export function filterRooms(rooms: Room[], filter: RoomFilter): Room[] {
  return rooms.filter(
    (room) =>
      !virtualRooms.includes(room.name) &&
      (filter.building === null || room.building === filter.building) &&
      (room.capacity ?? 0) >= filter.minCapacity &&
      (!filter.accessible || room.accessible),
  );
}

// Livre, livre por menos de uma hora ou ocupada: a cor do quadrado.
export function roomTone(status: RoomStatus, minute: number): 'free' | 'short' | 'busy' {
  if (!status.free) return 'busy';
  return status.until !== null && status.until - minute < 60 ? 'short' : 'free';
}

// As salas de cada prédio num minuto. Prédios em ordem alfabética e salas na ordem do nome, para
// cada quadrado ficar no lugar enquanto a hora muda.
// "Salas" do USPolis que são aula à distância: não dá para usar nenhuma.
const virtualRooms = ['Web', 'Remoto'];

export function roomsByBuilding(
  rooms: Room[],
  byRoom: Map<number, Occupation[]>,
  minute: number,
): BuildingRooms[] {
  const buildings = new Map<string, BuildingRooms>();
  for (const room of rooms) {
    const group = buildings.get(room.building) ?? { building: room.building, total: 0, rooms: [] };
    group.total++;
    group.rooms.push({ room, status: roomStatus(byRoom.get(room.id) ?? [], minute) });
    buildings.set(room.building, group);
  }
  return [...buildings.values()]
    .sort((a, b) => a.building.localeCompare(b.building, 'pt-BR'))
    .map((group) => ({
      ...group,
      rooms: group.rooms.sort((a, b) =>
        a.room.name.localeCompare(b.room.name, 'pt-BR', { numeric: true }),
      ),
    }));
}

const kindLabels: Record<OccupationKind, string> = {
  class: 'Aula',
  exam: 'Prova',
  meeting: 'Reunião',
  event: 'Evento',
};

// "Aula de PCS3110", "Prova de MAT2453", "Reunião".
export function occupationLabel(occupation: Occupation): string {
  const label = kindLabels[occupation.kind];
  return occupation.subjectCode ? `${label} de ${occupation.subjectCode}` : label;
}

export function statusLabel(status: RoomStatus): string {
  if (status.free) {
    return status.until === null ? 'livre o resto do dia' : `livre até ${formatTime(status.until)}`;
  }
  return `${occupationLabel(status.occupation)} até ${formatTime(status.until)}`;
}

// ---------- Turmas ----------

// Os semestres de uma lista de códigos de turma, do mais antigo ao mais novo.
export function periodsOf(sectionCodes: string[]): Period[] {
  const periods = new Map<string, Period>();
  for (const code of sectionCodes) {
    const period = periodOf(code);
    if (period) periods.set(period.key, period);
  }
  return [...periods.values()].sort((a, b) => a.year - b.year || a.term - b.term);
}

// Junta as turmas do JupiterWeb e as salas do USPolis, só do semestre escolhido (period, como
// "2027.1"; null para todos). Código de turma fora do padrão fica em qualquer semestre. O nome de
// cada disciplina vem de `names` (public.disciplines) ou, se ela não estiver lá, do USPolis.
export function buildSubjects(
  sections: SectionRow[],
  classRooms: ClassRoom[],
  names: Map<string, string>,
  period: string | null,
): Map<string, Subject> {
  const inPeriod = (code: string) => {
    const found = periodOf(code);
    return !period || !found || found.key === period;
  };
  const subjects = new Map<string, Subject>();
  const subjectOf = (code: string, name: string) => {
    const subject = subjects.get(code) ?? { code, name: names.get(code) ?? name, sections: [] };
    if (!subject.name && name) subject.name = name;
    subjects.set(code, subject);
    return subject;
  };
  const sectionOf = (subject: Subject, code: string) => {
    let section = subject.sections.find((item) => item.code === code);
    if (!section) {
      section = {
        subjectCode: subject.code,
        code,
        kind: null,
        theoryCode: null,
        seats: null,
        enrolled: null,
        groups: [],
        meetings: [],
        startsOn: null,
        endsOn: null,
      };
      subject.sections.push(section);
    }
    return section;
  };

  for (const item of classRooms) {
    if (!inPeriod(item.classCode)) continue;
    const section = sectionOf(subjectOf(item.subjectCode, item.subjectName ?? ''), item.classCode);
    section.meetings.push({
      day: item.weekDay,
      start: item.startsMin,
      end: item.endsMin,
      roomId: item.roomId,
    });
  }

  for (const row of sections) {
    if (!inPeriod(row.code)) continue;
    const section = sectionOf(subjectOf(row.subjectCode, ''), row.code);
    section.kind = row.kind;
    section.theoryCode = row.theoryCode;
    section.seats = row.seats;
    section.enrolled = row.enrolled;
    section.groups = row.seatGroups.map(([name]) => name);
    section.startsOn = row.startsOn;
    section.endsOn = row.endsOn;
    // Aula do JupiterWeb que o USPolis não tem (nem num horário que se sobreponha) entra sem sala.
    for (const [day, start, end] of row.schedule) {
      const known = section.meetings.some(
        (meeting) => meeting.day === day && meeting.start < end && start < meeting.end,
      );
      if (!known) section.meetings.push({ day, start, end, roomId: null });
    }
  }

  for (const subject of subjects.values()) {
    subject.sections.sort((a, b) => a.code.localeCompare(b.code));
    for (const section of subject.sections) {
      section.meetings.sort((a, b) => a.day - b.day || a.start - b.start);
    }
  }
  return subjects;
}

// Busca pelo código ("PCS31") ou por palavras do nome ("calculo 2"), sem acento.
export function searchSubjects(subjects: Map<string, Subject>, query: string, max = 12): Subject[] {
  const text = withoutAccents(query.trim());
  if (text.length < 2) return [];
  const words = text.split(/\s+/);
  const found: Subject[] = [];
  for (const subject of subjects.values()) {
    const code = subject.code.toLowerCase();
    const name = withoutAccents(subject.name);
    if (
      code.startsWith(text) ||
      words.every((word) => name.includes(word) || code.includes(word))
    ) {
      found.push(subject);
    }
  }
  return found
    .sort(
      (a, b) =>
        Number(!a.code.toLowerCase().startsWith(text)) -
          Number(!b.code.toLowerCase().startsWith(text)) || a.code.localeCompare(b.code),
    )
    .slice(0, max);
}

export const isFull = (section: ClassSection) =>
  section.seats !== null && section.seats > 0 && (section.enrolled ?? 0) >= section.seats;

// "prática da turma 2027101", "prática" ou "".
export function sectionKindLabel(section: ClassSection): string {
  if (section.theoryCode) return `prática da turma ${section.theoryCode}`;
  return section.kind && /Prática/.test(section.kind) ? 'prática' : '';
}

export function seatsLabel(section: ClassSection): string {
  return section.seats ? `${section.enrolled ?? 0} matriculados de ${section.seats} vagas` : '';
}

// "seg 7h30–9h10, Biênio C1-03".
export function meetingLabel(meeting: Meeting, rooms: Map<number, Room>): string {
  const room = meeting.roomId === null ? undefined : rooms.get(meeting.roomId);
  return `${weekdayShort[meeting.day] ?? '?'} ${formatTime(meeting.start)}–${formatTime(meeting.end)}, ${room ? `${room.building} ${room.name}` : 'sala a definir'}`;
}

// ---------- Minha grade ----------

// A grade é a lista das turmas escolhidas, como "PCS3110|2027101". Fica só no aparelho.
export const timetableKey = (subjectCode: string, sectionCode: string) =>
  `${subjectCode}|${sectionCode}`;

const validKey = /^[A-Z0-9]{7}\|\w{1,12}$/;

// O link para compartilhar leva a grade no próprio endereço, sem passar por servidor:
// ?grade=PCS3110~2027101.MAT2453~2027102
export function encodeTimetable(keys: string[]): string {
  return keys.map((key) => key.replace('|', '~')).join('.');
}

export function decodeTimetable(param: string | null | undefined): string[] {
  if (!param) return [];
  const keys = param
    .split('.')
    .map((part) => part.replace('~', '|'))
    .filter((key) => validKey.test(key));
  return [...new Set(keys)].slice(0, 30);
}

export type TimetableBlock = {
  subjectCode: string;
  subjectName: string;
  sectionCode: string;
  day: number;
  start: number;
  end: number;
  roomId: number | null;
  // Primeiro e último dia de aula da turma, quando o JupiterWeb publica.
  startsOn: string | null;
  endsOn: string | null;
  // Choca com uma aula de outra turma da grade.
  conflict: boolean;
  // Horário que a pessoa reservou no montador (estágio, optativa de fora), sem turma nem sala.
  reserved?: boolean;
};

// As aulas da grade, por dia e horário, e as turmas que não estão no semestre escolhido.
export function timetableBlocks(
  keys: string[],
  subjects: Map<string, Subject>,
): { blocks: TimetableBlock[]; missing: string[] } {
  const blocks: TimetableBlock[] = [];
  const missing: string[] = [];
  for (const key of keys) {
    const [subjectCode, sectionCode] = key.split('|');
    const subject = subjects.get(subjectCode);
    const section = subject?.sections.find((item) => item.code === sectionCode);
    if (!subject || !section) {
      missing.push(key);
      continue;
    }
    for (const meeting of section.meetings) {
      blocks.push({
        subjectCode,
        subjectName: subject.name,
        sectionCode,
        day: meeting.day,
        start: meeting.start,
        end: meeting.end,
        roomId: meeting.roomId,
        startsOn: section.startsOn,
        endsOn: section.endsOn,
        conflict: false,
      });
    }
  }
  for (const block of blocks) {
    block.conflict = blocks.some(
      (other) =>
        other !== block &&
        other.day === block.day &&
        timetableKey(other.subjectCode, other.sectionCode) !==
          timetableKey(block.subjectCode, block.sectionCode) &&
        other.start < block.end &&
        block.start < other.end,
    );
  }
  blocks.sort((a, b) => a.day - b.day || a.start - b.start);
  return { blocks, missing };
}

// Minutos de aula por semana.
export function weeklyMinutes(blocks: TimetableBlock[]): number {
  return blocks.reduce((total, block) => total + block.end - block.start, 0);
}

// "14:00", "14h", "14h30" ou "1430" em minutos desde a meia-noite; null se não for um horário.
export function parseTime(text: string): number | null {
  const match = /^(\d{1,2})\s*[h:]?\s*(\d{2})?$/i.exec(text.trim());
  if (!match) return null;
  const minute = Number(match[1]) * 60 + Number(match[2] ?? 0);
  return Number(match[1]) < 24 && Number(match[2] ?? 0) < 60 ? minute : null;
}

// Dia da semana de uma data "2027-03-01", com 0 = segunda.
export const weekdayOf = (date: string) => (new Date(`${date}T12:00:00Z`).getUTCDay() + 6) % 7;

// Fim da série: o último minuto do último dia de aula em São Paulo, em UTC (o formato exige UTC
// quando o início tem fuso). São Paulo está em UTC-3 o ano todo.
function icsUntil(date: string) {
  return `${addDays(date, 1).replace(/-/g, '')}T025959Z`;
}

function icsLocal(date: string, minute: number) {
  const time = `${String(Math.floor(minute / 60)).padStart(2, '0')}${String(minute % 60).padStart(2, '0')}00`;
  return `${date.replace(/-/g, '')}T${time}`;
}

// Arquivo .ics com cada aula se repetindo toda semana, da primeira ocorrência (a partir de hoje e
// do início da turma) até o último dia de aula que o JupiterWeb publica. Turma sem data de fim
// fica sem fim, e a tela explica como apagar a série; turma que já acabou fica de fora.
export function buildTimetableIcs(
  blocks: TimetableBlock[],
  rooms: Map<number, Room>,
  today: string,
  now = new Date(),
): string {
  const stamp = now.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const todayWeekday = weekdayOf(today);
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Gremio Politecnico da USP//Minha grade//PT-BR',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:Minha grade (Poli)',
    'X-WR-TIMEZONE:America/Sao_Paulo',
    'BEGIN:VTIMEZONE',
    'TZID:America/Sao_Paulo',
    'BEGIN:STANDARD',
    'DTSTART:19700101T000000',
    'TZOFFSETFROM:-0300',
    'TZOFFSETTO:-0300',
    'TZNAME:-03',
    'END:STANDARD',
    'END:VTIMEZONE',
  ];
  for (const block of blocks) {
    if (block.endsOn && block.endsOn < today) continue;
    // A partir de hoje ou do início da turma, o que vier depois.
    const from = block.startsOn && block.startsOn > today ? block.startsOn : today;
    const fromWeekday = from === today ? todayWeekday : weekdayOf(from);
    const date = addDays(from, (block.day - fromWeekday + 7) % 7);
    if (block.endsOn && date > block.endsOn) continue;
    const room = block.roomId === null ? undefined : rooms.get(block.roomId);
    lines.push(
      'BEGIN:VEVENT',
      `UID:grade-${`${block.subjectCode}-${block.sectionCode}-${block.day}-${block.start}`.replace(/[^\w-]/g, '')}@gremio-politecnico`,
      `DTSTAMP:${stamp}`,
      `DTSTART;TZID=America/Sao_Paulo:${icsLocal(date, block.start)}`,
      `DTEND;TZID=America/Sao_Paulo:${icsLocal(date, block.end)}`,
      block.endsOn ? `RRULE:FREQ=WEEKLY;UNTIL=${icsUntil(block.endsOn)}` : 'RRULE:FREQ=WEEKLY',
      `SUMMARY:${icsText(`${block.subjectCode} ${block.subjectName}`.trim())}`,
      `LOCATION:${icsText(room ? `${room.building}, ${room.name}` : 'Sala a definir')}`,
      `DESCRIPTION:${icsText(`Turma ${block.sectionCode}\nSala segundo o USPolis: confira antes da primeira aula.`)}`,
      'END:VEVENT',
    );
  }
  lines.push('END:VCALENDAR');
  return lines.map(foldIcsLine).join('\r\n') + '\r\n';
}
