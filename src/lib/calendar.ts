// Lógica da Agenda que não depende de banco nem de tela: datas no fuso de São Paulo, a grade
// do mês, os rótulos em português, os filtros e o arquivo .ics. Não importa nada do Supabase
// nem do armazenamento, para ser testada sem navegador (e2e/agenda.spec.ts) e reaproveitada
// pelo app. Os dados vêm de src/lib/agenda.ts.
//
// Datas são texto AAAA-MM-DD, sem hora. As contas usam o meio-dia UTC, que nunca cai no dia
// vizinho, qualquer que seja o fuso do aparelho.

export type CalendarEvent = {
  id: number;
  track: string;
  title: string;
  // Primeiro e último dia (AAAA-MM-DD). Num evento de um dia só, os dois são iguais.
  startsOn: string;
  endsOn: string;
  important: boolean;
  note: string | null;
  sourceName: string;
  sourceUrl: string | null;
};

const months = [
  'janeiro',
  'fevereiro',
  'março',
  'abril',
  'maio',
  'junho',
  'julho',
  'agosto',
  'setembro',
  'outubro',
  'novembro',
  'dezembro',
];
export const weekdays = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];

// Hoje no fuso de São Paulo, como AAAA-MM-DD. As datas são do campus, não do aparelho.
export function todayInSaoPaulo(now = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(now);
}

function toDate(date: string) {
  return new Date(`${date}T12:00:00Z`);
}

function toIso(date: Date) {
  return date.toISOString().slice(0, 10);
}

export function addDays(date: string, days: number): string {
  const result = toDate(date);
  result.setUTCDate(result.getUTCDate() + days);
  return toIso(result);
}

// 0 é domingo.
export const weekdayOf = (date: string) => toDate(date).getUTCDay();

export const daysBetween = (from: string, to: string) =>
  Math.round((toDate(to).getTime() - toDate(from).getTime()) / 86_400_000);

// Quanto falta para uma data: "Faltam 18 dias", "É hoje", "Já começou", "Já passou".
export function countdown(
  { startsOn, endsOn }: Pick<CalendarEvent, 'startsOn' | 'endsOn'>,
  today: string,
): string {
  const days = daysBetween(today, startsOn);
  if (days > 0) return days === 1 ? 'Falta 1 dia' : `Faltam ${days} dias`;
  if (endsOn < today) return 'Já passou';
  return days === 0 ? 'É hoje' : 'Já começou';
}

// O ano que a Agenda desenha: o deste ano, enquanto ele tiver datas pela frente.
export function yearToShow(events: CalendarEvent[], today: string): number {
  const next = upcoming(events, today)[0];
  return Number((next && next.startsOn > today ? next.startsOn : today).slice(0, 4));
}

// Mês como AAAA-MM.
// "Hoje", "Amanhã" ou o dia da semana.
export function shortDay(date: string, today: string) {
  const days = daysBetween(today, date);
  if (days === 0) return 'Hoje';
  if (days === 1) return 'Amanhã';
  const name = weekdays[weekdayOf(date)];
  return name[0].toUpperCase() + name.slice(1);
}

// "hoje", "amanhã" ou "segunda, 28/12", no meio de uma frase.
export function longDay(date: string, today: string) {
  const day = shortDay(date, today).toLowerCase();
  return daysBetween(today, date) < 2
    ? day
    : `${day}, ${Number(date.slice(8))}/${date.slice(5, 7)}`;
}

export function addMonths(month: string, count: number): string {
  const [year, monthNumber] = month.split('-').map(Number);
  return toIso(new Date(Date.UTC(year, monthNumber - 1 + count, 1, 12))).slice(0, 7);
}

// As semanas que a grade mostra para um mês (AAAA-MM), de domingo a sábado, com os dias do
// mês anterior e do seguinte que completam a primeira e a última semana.
export function monthGrid(month: string): string[][] {
  const first = `${month}-01`;
  const start = addDays(first, -toDate(first).getUTCDay());
  const last = addDays(`${addMonths(month, 1)}-01`, -1);
  const weeks: string[][] = [];
  for (let day = start; day <= last; day = addDays(day, 7)) {
    weeks.push(Array.from({ length: 7 }, (_, index) => addDays(day, index)));
  }
  return weeks;
}

function dayNumber(date: string) {
  const day = toDate(date).getUTCDate();
  return day === 1 ? '1º' : String(day);
}

function monthName(date: string) {
  return months[toDate(date).getUTCMonth()];
}

// "Março de 2027", para um mês AAAA-MM.
export function monthLabel(month: string): string {
  const name = monthName(`${month}-01`);
  return `${name[0].toUpperCase()}${name.slice(1)} de ${month.slice(0, 4)}`;
}

// "segunda, 1º de março de 2027".
export function dayLabel(date: string): string {
  return `${weekdays[toDate(date).getUTCDay()]}, ${dayNumber(date)} de ${monthName(date)} de ${date.slice(0, 4)}`;
}

// "1º de março (segunda)", "22 a 27 de março", "29 de novembro a 6 de dezembro". O ano só
// aparece quando o evento atravessa a virada do ano.
export function rangeLabel(event: Pick<CalendarEvent, 'startsOn' | 'endsOn'>): string {
  const { startsOn, endsOn } = event;
  if (startsOn === endsOn) {
    return `${dayNumber(startsOn)} de ${monthName(startsOn)} (${weekdays[toDate(startsOn).getUTCDay()]})`;
  }
  if (startsOn.slice(0, 4) !== endsOn.slice(0, 4)) {
    return `${dayNumber(startsOn)} de ${monthName(startsOn)} de ${startsOn.slice(0, 4)} a ${dayNumber(endsOn)} de ${monthName(endsOn)} de ${endsOn.slice(0, 4)}`;
  }
  if (startsOn.slice(0, 7) !== endsOn.slice(0, 7)) {
    return `${dayNumber(startsOn)} de ${monthName(startsOn)} a ${dayNumber(endsOn)} de ${monthName(endsOn)}`;
  }
  return `${dayNumber(startsOn)} a ${dayNumber(endsOn)} de ${monthName(endsOn)}`;
}

// As trilhas que têm datas, em ordem alfabética.
export function tracksOf(events: CalendarEvent[]): string[] {
  return [...new Set(events.map((event) => event.track))].sort((a, b) =>
    a.localeCompare(b, 'pt-BR'),
  );
}

// Com null, todas as trilhas.
export function filterByTrack(events: CalendarEvent[], track: string | null): CalendarEvent[] {
  return track === null ? events : events.filter((event) => event.track === track);
}

function byStart(a: CalendarEvent, b: CalendarEvent) {
  return a.startsOn.localeCompare(b.startsOn) || a.endsOn.localeCompare(b.endsOn) || a.id - b.id;
}

// Os eventos que acontecem num dia, inclusive os de vários dias que passam por ele.
export function eventsOn(events: CalendarEvent[], date: string): CalendarEvent[] {
  return events.filter((event) => event.startsOn <= date && event.endsOn >= date).sort(byStart);
}

// O que ainda não acabou, do mais próximo ao mais distante.
export function upcoming(events: CalendarEvent[], today: string): CalendarEvent[] {
  return events.filter((event) => event.endsOn >= today).sort(byStart);
}

// O primeiro evento que começa depois de um dia.
export function nextAfter(events: CalendarEvent[], date: string): CalendarEvent | undefined {
  return events.filter((event) => event.startsOn > date).sort(byStart)[0];
}

// A lista por mês (AAAA-MM). Um evento que já começou fica no mês de hoje.
export function groupByMonth(
  events: CalendarEvent[],
  today: string,
): { month: string; events: CalendarEvent[] }[] {
  const groups: { month: string; events: CalendarEvent[] }[] = [];
  for (const event of upcoming(events, today)) {
    const month = (event.startsOn < today ? today : event.startsOn).slice(0, 7);
    const group = groups.at(-1);
    if (group?.month === month) group.events.push(event);
    else groups.push({ month, events: [event] });
  }
  return groups;
}

// ---------- .ics (RFC 5545) ----------

// Texto de uma propriedade: barra, ponto e vírgula, vírgula e quebra de linha são escapados.
export function icsText(text: string) {
  return text.replace(/[\\;,]/g, (char) => `\\${char}`).replace(/\r?\n/g, '\\n');
}

function utf8Length(char: string) {
  const code = char.codePointAt(0) ?? 0;
  if (code < 0x80) return 1;
  if (code < 0x800) return 2;
  if (code < 0x10000) return 3;
  return 4;
}

// Linhas de no máximo 75 bytes; a continuação começa com um espaço. Sem cortar um caractere
// acentuado no meio.
export function foldIcsLine(line: string): string {
  const parts: string[] = [];
  let current = '';
  let bytes = 0;
  for (const char of line) {
    const size = utf8Length(char);
    if (bytes + size > 75) {
      parts.push(current);
      current = ' ';
      bytes = 1;
    }
    current += char;
    bytes += size;
  }
  parts.push(current);
  return parts.join('\r\n');
}

// Arquivo .ics com eventos de dia inteiro. Os importantes têm alarme às 9h da véspera
// (15 horas antes da meia-noite do primeiro dia). O UID usa o id do banco, então baixar de
// novo atualiza os eventos já importados em vez de duplicá-los, nos calendários que respeitam o UID.
export function buildIcs(events: CalendarEvent[], now = new Date()): string {
  const stamp = now.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const date = (value: string) => value.replace(/-/g, '');
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Gremio Politecnico da USP//Agenda//PT-BR',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:Agenda da Poli',
  ];
  for (const event of events) {
    const description = [event.track, event.note, `Fonte: ${event.sourceName}`]
      .filter(Boolean)
      .join('\n');
    lines.push(
      'BEGIN:VEVENT',
      `UID:agenda-${event.id}@gremio-politecnico`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${date(event.startsOn)}`,
      // O fim é exclusivo: o dia seguinte ao último.
      `DTEND;VALUE=DATE:${date(addDays(event.endsOn, 1))}`,
      `SUMMARY:${icsText(event.title)}`,
      `DESCRIPTION:${icsText(description)}`,
      ...(event.sourceUrl ? [`URL:${event.sourceUrl}`] : []),
      'TRANSP:TRANSPARENT',
      ...(event.important
        ? [
            'BEGIN:VALARM',
            'ACTION:DISPLAY',
            `DESCRIPTION:${icsText(event.title)}`,
            'TRIGGER:-PT15H',
            'END:VALARM',
          ]
        : []),
      'END:VEVENT',
    );
  }
  lines.push('END:VCALENDAR');
  return lines.map(foldIcsLine).join('\r\n') + '\r\n';
}
