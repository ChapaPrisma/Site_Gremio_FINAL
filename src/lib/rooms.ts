import { addDays, todayInSaoPaulo } from './calendar';
import type { Slot, Student } from './schedule-builder';
import { readItem, writeItem } from './storage';
import { supabase } from './supabase';
import type { ClassRoom, Occupation, OccupationKind, Room, SectionRow } from './timetable';

// Dados da tela Salas e grade. Chegam ao banco por buscas agendadas no USPolis e no JupiterWeb
// (supabase/migrations/*_create_rooms.sql e supabase/functions/sync-class-sections); aqui só
// lemos as tabelas e guardamos uma cópia no aparelho. O nome de cada disciplina vem de
// public.disciplines (frente Disciplinas). A lógica fica em src/lib/timetable.ts.

export type RoomsData = {
  rooms: Room[];
  // Ocupações de `date` (o dia em que os dados foram buscados) e dos seis dias seguintes.
  date: string;
  occupations: Occupation[];
  classRooms: ClassRoom[];
  sections: SectionRow[];
  // Nome de cada disciplina que tem turma ou sala, por código.
  disciplineNames: Record<string, string>;
  // As obrigatórias de cada curso, por semestre (currículo EC-DCN, o que o JupiterWeb publica).
  courses: CourseGrade[];
  // Última busca certa em cada fonte (ISO 8601).
  uspolisCheckedAt: string | null;
  jupiterCheckedAt: string | null;
};

export type CourseGrade = {
  id: string;
  name: string;
  required: { code: string; semester: number }[];
};

// Quantos dias a tela mostra. O banco guarda duas semanas (private.save_rooms).
export const daysShown = 7;

const cacheKey = 'rooms:week';
const pageSize = 1000;

// A API devolve no máximo 1000 linhas por pedido: as turmas do semestre passam disso.
async function fetchAll<T>(
  table: string,
  columns: string,
  order: string[],
  between?: { column: string; from: string; to: string },
): Promise<T[]> {
  const all: T[] = [];
  for (let from = 0; ; from += pageSize) {
    let query = supabase.from(table).select(columns);
    if (between) query = query.gte(between.column, between.from).lte(between.column, between.to);
    for (const column of order) query = query.order(column);
    const { data, error } = await query.range(from, from + pageSize - 1);
    if (error) throw error;
    all.push(...(data as T[]));
    if (data.length < pageSize) return all;
  }
}

type RoomRow = Room;
type OccupationRow = {
  room_id: number;
  date: string;
  starts_min: number;
  ends_min: number;
  kind: OccupationKind;
  subject_code: string | null;
  class_code: string | null;
};
type ClassRoomRow = {
  subject_code: string;
  class_code: string;
  subject_name: string | null;
  week_day: number;
  starts_min: number;
  ends_min: number;
  room_id: number | null;
};
type SectionDbRow = {
  subject_code: string;
  code: string;
  kind: string | null;
  theory_code: string | null;
  schedule: Slot[];
  seats: number | null;
  enrolled: number | null;
  seat_groups: [string, number, number][];
  starts_on: string | null;
  ends_on: string | null;
};

export async function fetchRoomsData(): Promise<RoomsData> {
  const date = todayInSaoPaulo();
  const [checks, rooms, occupations, classRooms, sections, disciplines, courses] =
    await Promise.all([
      supabase.from('source_checks').select('source, checked_at'),
      fetchAll<RoomRow>('rooms', 'id, building, name, capacity, floor, accessible', ['id']),
      fetchAll<OccupationRow>(
        'room_occupations',
        'room_id, date, starts_min, ends_min, kind, subject_code, class_code',
        ['date', 'room_id', 'starts_min', 'ends_min'],
        { column: 'date', from: date, to: addDays(date, daysShown - 1) },
      ),
      fetchAll<ClassRoomRow>(
        'class_rooms',
        'subject_code, class_code, subject_name, week_day, starts_min, ends_min, room_id',
        ['subject_code', 'class_code', 'week_day', 'starts_min', 'ends_min'],
      ),
      fetchAll<SectionDbRow>(
        'class_sections',
        'subject_code, code, kind, theory_code, schedule, seats, enrolled, seat_groups, starts_on, ends_on',
        ['subject_code', 'code'],
      ),
      fetchAll<{ code: string; name: string }>('disciplines', 'code, name', ['code']),
      supabase
        .from('courses')
        .select('id, name, course_disciplines(discipline_code, semester)')
        .eq('course_disciplines.kind', 'required'),
    ]);
  if (checks.error) throw checks.error;
  if (courses.error) throw courses.error;
  const checkedAt = (source: string) =>
    (checks.data as { source: string; checked_at: string | null }[]).find(
      (row) => row.source === source,
    )?.checked_at ?? null;

  // Só os nomes que a tela usa, para a cópia no aparelho ficar pequena.
  const grades = courses.data as {
    id: string;
    name: string;
    course_disciplines: { discipline_code: string; semester: number }[];
  }[];
  const used = new Set([
    ...grades.flatMap((row) => row.course_disciplines.map((item) => item.discipline_code)),
    ...sections.map((row) => row.subject_code),
    ...classRooms.map((row) => row.subject_code),
  ]);
  const disciplineNames = Object.fromEntries(
    disciplines.filter((row) => used.has(row.code)).map((row) => [row.code, row.name]),
  );

  const data: RoomsData = {
    rooms,
    date,
    occupations: occupations.map((row) => ({
      roomId: row.room_id,
      date: row.date,
      startsMin: row.starts_min,
      endsMin: row.ends_min,
      kind: row.kind,
      subjectCode: row.subject_code,
      classCode: row.class_code,
    })),
    classRooms: classRooms.map((row) => ({
      subjectCode: row.subject_code,
      classCode: row.class_code,
      subjectName: row.subject_name,
      weekDay: row.week_day,
      startsMin: row.starts_min,
      endsMin: row.ends_min,
      roomId: row.room_id,
    })),
    sections: sections.map((row) => ({
      subjectCode: row.subject_code,
      code: row.code,
      kind: row.kind,
      theoryCode: row.theory_code,
      schedule: row.schedule,
      seats: row.seats,
      enrolled: row.enrolled,
      seatGroups: row.seat_groups,
      startsOn: row.starts_on,
      endsOn: row.ends_on,
    })),
    disciplineNames,
    courses: grades
      .map((row) => ({
        id: row.id,
        name: row.name.replace(/^(Ciclo Básico - )?(Engenharia (de )?)?/, ''),
        required: row.course_disciplines
          .map((item) => ({ code: item.discipline_code, semester: item.semester }))
          .sort((a, b) => a.semester - b.semester || a.code.localeCompare(b.code)),
      }))
      .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR')),
    uspolisCheckedAt: checkedAt('uspolis'),
    jupiterCheckedAt: checkedAt('jupiterweb'),
  };
  await writeItem(cacheKey, JSON.stringify(data));
  return data;
}

// A última cópia guardada. As turmas valem o semestre todo; as ocupações, só no dia em que foram
// buscadas e nos seis seguintes: depois disso, a tela não mostra salas livres.
export async function readCachedRoomsData(): Promise<RoomsData | null> {
  const saved = await readItem(cacheKey);
  if (!saved) return null;
  try {
    return JSON.parse(saved) as RoomsData;
  } catch {
    return null;
  }
}

// "Minha grade": a lista de turmas escolhidas fica só no aparelho, sem ir a servidor nenhum.
const timetableKey = 'rooms:my-timetable';

export async function readMyTimetable(): Promise<string[]> {
  const saved = await readItem(timetableKey);
  try {
    const keys = saved ? (JSON.parse(saved) as unknown) : [];
    return Array.isArray(keys) ? keys.filter((key) => typeof key === 'string') : [];
  } catch {
    return [];
  }
}

// O curso escolhido no montador também fica só no aparelho.
const studentKey = 'rooms:student';

export async function readStudent(): Promise<Student> {
  try {
    return (JSON.parse((await readItem(studentKey)) ?? '{}') as Student | null) ?? {};
  } catch {
    return {};
  }
}

export async function saveStudent(student: Student): Promise<void> {
  await writeItem(studentKey, JSON.stringify(student));
}

export async function saveMyTimetable(keys: string[]): Promise<void> {
  await writeItem(timetableKey, JSON.stringify(keys));
}
