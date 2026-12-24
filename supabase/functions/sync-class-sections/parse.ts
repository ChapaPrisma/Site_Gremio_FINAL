// Leitura das páginas públicas de turmas do JupiterWeb (obterTurma). Sem dependência do Deno nem
// do navegador: a Edge Function usa (index.ts) e e2e/rooms.spec.ts testa com uma página de exemplo.
//
// A ideia de ler a página "obterTurma" sem login vem do MatrUSP (https://github.com/matrusp/matrusp).
// Nada do código de lá foi copiado.
//
// Professores: a página traz o nome de quem dá cada turma, e a leitura PULA essa coluna
// (docs/lgpd.md: na dúvida, não coletar). Para passar a guardar, leia a 4ª célula das linhas de
// horário em parseSections, acrescente `professors text[]` em public.class_sections e mostre na
// tela (src/lib/timetable.ts, tipo ClassSection).

export type ParsedSection = {
  code: string;
  // "Teórica", "Prática", "Prática Vinculada"..., como o JupiterWeb escreve.
  kind: string;
  // Turma teórica a que esta prática está vinculada ("" se nenhuma).
  theoryCode: string;
  // [dia (0 = segunda), início, fim], em minutos.
  schedule: [number, number, number][];
  seats: number;
  enrolled: number;
  // [nome do grupo de vagas, vagas, matriculados]
  seatGroups: [string, number, number][];
  // Primeiro e último dia de aula, "2027-03-01" ("" se a página não traz).
  startsOn: string;
  endsOn: string;
};

const entities: Record<string, string> = {
  nbsp: ' ',
  aacute: 'á',
  eacute: 'é',
  iacute: 'í',
  oacute: 'ó',
  uacute: 'ú',
  atilde: 'ã',
  otilde: 'õ',
  acirc: 'â',
  ecirc: 'ê',
  ocirc: 'ô',
  ccedil: 'ç',
  agrave: 'à',
  Aacute: 'Á',
  Eacute: 'É',
  Iacute: 'Í',
  Oacute: 'Ó',
  Uacute: 'Ú',
  Atilde: 'Ã',
  Ccedil: 'Ç',
  amp: '&',
  quot: '"',
  lt: '<',
  gt: '>',
};

function decodeEntities(html: string) {
  return html.replace(/&(#\d+|\w+);/g, (match, name: string) =>
    name.startsWith('#') ? String.fromCharCode(Number(name.slice(1))) : (entities[name] ?? match),
  );
}

function cellText(html: string) {
  return decodeEntities(html.replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();
}

// Só as linhas mais internas (sem outra tabela dentro); cada uma vira a lista dos textos das células.
function rows(html: string): string[][] {
  return [...html.matchAll(/<tr[^>]*>((?:(?!<tr|<table)[\s\S])*?)<\/tr>/gi)].map((row) =>
    [...row[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map((cell) => cellText(cell[1])),
  );
}

const days: Record<string, number> = {
  seg: 0,
  ter: 1,
  qua: 2,
  qui: 3,
  sex: 4,
  sab: 5,
  sáb: 5,
  dom: 6,
};

function minutes(text: string | undefined) {
  const match = /^(\d{1,2}):(\d{2})$/.exec(text ?? '');
  return match ? Number(match[1]) * 60 + Number(match[2]) : null;
}

const count = (text: string | undefined) => (/^\d+$/.test(text ?? '') ? Number(text) : 0);

// "01/03/2027" vira "2027-03-01"; outra coisa vira "".
function isoDate(text: string | undefined) {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text ?? '');
  return match ? `${match[3]}-${match[2]}-${match[1]}` : '';
}

// Turmas de uma página obterTurma. Sem turmas: "Não existe oferecimento". O nome da disciplina,
// que a página também traz, vem de public.disciplines.
export function parseSections(html: string): { sections: ParsedSection[] } {
  const sections: (ParsedSection & { seatKind: string })[] = [];
  let current: (ParsedSection & { seatKind: string }) | null = null;
  let mode: 'schedule' | 'seats' | null = null;
  let day: number | null = null;

  for (const cells of rows(html)) {
    const first = cells[0] ?? '';
    if (/^Código da Turma Teórica/.test(first)) {
      if (current) current.theoryCode = (cells[1] ?? '').split(' ')[0];
      continue;
    }
    if (/^Código da Turma/.test(first)) {
      current = {
        code: (cells[1] ?? '').split(' ')[0],
        kind: '',
        theoryCode: '',
        schedule: [],
        seats: 0,
        enrolled: 0,
        seatGroups: [],
        startsOn: '',
        endsOn: '',
        seatKind: '',
      };
      sections.push(current);
      mode = null;
      continue;
    }
    if (!current) continue;
    if (/^Tipo da Turma/.test(first)) {
      current.kind = cells[1] ?? '';
      continue;
    }
    if (/^Início:/.test(first)) {
      current.startsOn = isoDate(cells[1]);
      continue;
    }
    if (/^Fim:/.test(first)) {
      current.endsOn = isoDate(cells[1]);
      continue;
    }
    if (/^Observações:/.test(first)) continue;
    if (first === 'Horário') {
      mode = 'schedule';
      continue;
    }
    if (cells.includes('Vagas') && cells.includes('Matriculados')) {
      mode = 'seats';
      continue;
    }
    if (mode === 'schedule' && cells.length >= 4) {
      // dia, início, fim e professor (pulado). Linha sem dia continua o dia anterior: outro
      // horário, ou outro professor no mesmo horário.
      const [dayText, startText, endText] = cells;
      if (dayText) day = days[dayText.toLowerCase()] ?? null;
      const start = minutes(startText);
      const end = minutes(endText);
      if (day !== null && start !== null && end !== null) current.schedule.push([day, start, end]);
      else if (day !== null && start === null && end !== null && current.schedule.length > 0) {
        const last = current.schedule[current.schedule.length - 1];
        last[2] = Math.max(last[2], end);
      }
    } else if (mode === 'seats') {
      // Linha do tipo de vaga: tipo, vagas, inscritos, pendentes, matriculados.
      // Linha de grupo: vazio, grupo, vagas, inscritos, pendentes, matriculados.
      if (cells.length === 5 && cells[0]) {
        current.seatKind = cells[0];
        current.seats += count(cells[1]);
        current.enrolled += count(cells[4]);
      } else if (cells.length === 6 && cells[1]) {
        current.seatGroups.push([
          `${current.seatKind}: ${cells[1]}`,
          count(cells[2]),
          count(cells[5]),
        ]);
      }
    }
  }

  return {
    sections: sections
      .filter((section) => section.code)
      .map(({ seatKind: _seatKind, ...section }) => ({
        ...section,
        // O mesmo dia e horário repetido (um por professor) vira um só.
        schedule: section.schedule.filter(
          (slot, index, all) => all.findIndex((other) => other.join() === slot.join()) === index,
        ),
      })),
  };
}
