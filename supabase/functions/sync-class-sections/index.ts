// Edge Function sync-class-sections: turmas do semestre (horários, vagas e vínculo entre teórica e
// prática), lidas das páginas públicas do JupiterWeb, para o montador de grade e "Onde é a minha
// aula" (src/app/guide/rooms.tsx). Ver docs/backend.md, seção "Salas e grade".
//
// Quem chama: o pg_cron, de madrugada, por private.request_class_sections_sync(). A função
// responde na hora e trabalha em segundo plano. Ela é pública (sem JWT), mas chamá-la mais vezes
// não consulta mais o JupiterWeb: private.claim_class_section_batch só entrega disciplinas
// vencidas (consultadas há mais de 3 dias) e no máximo uma rodada a cada 10 minutos.
//
// Gentileza com a USP: uma página por vez, com pausa de 1,5 s, no máximo 30 disciplinas por
// rodada. Nada de login, cookie ou credencial.
//
// Grava direto no banco pela conexão do próprio projeto (SUPABASE_DB_URL, que o Supabase põe em
// toda Edge Function), chamando funções do schema private.

import postgres from 'npm:postgres@3.4.5';

import { parseSections, parseSubjectList } from './parse.ts';

const base = 'https://uspdigital.usp.br/jupiterweb/';
const agent = 'Site do Gremio Politecnico (turmas para o montador de grade; ideia do MatrUSP)';
const batchSize = 30;
const pauseMs = 1500;

declare const EdgeRuntime: { waitUntil(promise: Promise<unknown>): void };

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

let requests = 0;
async function page(path: string): Promise<string> {
  if (requests++ > 0) await wait(pauseMs);
  const response = await fetch(base + path, {
    headers: { 'User-Agent': agent },
    signal: AbortSignal.timeout(60_000),
  });
  if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`);
  // O JupiterWeb responde em ISO-8859-1.
  return new TextDecoder('iso-8859-1').decode(await response.arrayBuffer());
}

async function run() {
  const url = Deno.env.get('SUPABASE_DB_URL');
  if (!url) throw new Error('Falta SUPABASE_DB_URL');
  const sql = postgres(url, { max: 1, prepare: false });
  let saved = 0;
  let empty = 0;
  let failed = 0;
  try {
    const codes = (await sql`select private.claim_class_section_batch(${batchSize}) as code`).map(
      (row) => row.code as string,
    );
    if (codes.length === 0) return;

    // A lista de disciplinas da Poli, uma vez por dia. As que o USPolis tem entram pela trava.
    const [{ due }] = await sql`select private.class_section_list_is_due() as due`;
    if (due) {
      const list = parseSubjectList(await page('jupDisciplinaLista?letra=A-Z&tipo=T&codcg=3'));
      if (list.length > 0) await sql`select private.save_class_section_list(${list})`;
    }

    // Entre um semestre e outro, o JupiterWeb tira do ar as turmas do semestre que acabou antes
    // de publicar as do próximo, e responde "Não existe oferecimento" para todas as disciplinas.
    // Por isso uma disciplina sem oferecimento só perde as turmas se outra disciplina da mesma
    // rodada veio com turmas (o JupiterWeb está publicando). Senão, as turmas do último semestre
    // publicado ficam guardadas.
    const withoutSections: string[] = [];
    for (const code of codes) {
      try {
        const { name, sections } = parseSections(
          await page(`obterTurma?print=true&sgldis=${code}`),
        );
        if (sections.length === 0) {
          withoutSections.push(code);
          continue;
        }
        await sql`select private.save_class_sections(${code}, ${name}, ${sql.json(sections)})`;
        saved++;
      } catch (error) {
        failed++;
        await sql`select private.release_class_section_subject(${code})`;
        // O JupiterWeb está mal: para por aqui e tenta na próxima rodada.
        if (/HTTP 5\d\d|timeout|aborted/i.test(String(error))) break;
      }
    }
    if (saved > 0) {
      for (const code of withoutSections) {
        await sql`select private.save_class_sections(${code}, '', '[]'::jsonb)`;
      }
    }
    empty = withoutSections.length;
    await sql`select private.finish_class_section_batch(${failed === 0}, ${`${saved} disciplinas com turmas, ${empty} sem oferecimento${saved > 0 ? '' : ' (guardadas)'}, ${failed} com erro, ${requests} pedidos ao JupiterWeb`}, ${saved > 0})`;
  } catch (error) {
    await sql`select private.finish_class_section_batch(false, ${String(error)}, false)`.catch(
      () => {},
    );
  } finally {
    await sql.end();
  }
}

Deno.serve(() => {
  requests = 0;
  EdgeRuntime.waitUntil(run().catch((error) => console.error(error)));
  return new Response(JSON.stringify({ ok: true, motivo: 'rodada pedida' }), {
    status: 202,
    headers: { 'Content-Type': 'application/json' },
  });
});
