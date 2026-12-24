// Edge Function sync-class-sections: turmas do semestre (horários, vagas, vínculo entre teórica e
// prática, início e fim), lidas das páginas públicas do JupiterWeb, para o montador de grade e
// "Onde é a minha aula" (src/app/guide/rooms.tsx). Ver docs/backend.md, seção "Salas e grade".
//
// Quem chama: o pg_cron, de madrugada, por private.request_class_sections_sync(). A função
// responde na hora e trabalha em segundo plano. Ela é pública (sem JWT), mas chamá-la mais vezes
// não consulta mais o JupiterWeb: private.claim_class_section_batch só entrega disciplinas entre
// 3h e 6h de São Paulo, uma rodada por vez e no máximo uma a cada 8 minutos.
//
// Gentileza com a USP: uma página por vez, com pausa de 1,5 s, no máximo 15 disciplinas por
// rodada. Recusa (403, 429), erro do servidor (5xx) ou demora encerram a rodada. Nada de login,
// cookie ou credencial.
//
// Grava direto no banco pela conexão do próprio projeto (SUPABASE_DB_URL, que o Supabase põe em
// toda Edge Function), chamando funções do schema private.

import postgres from 'npm:postgres@3.4.5';

import { parseSections } from './parse.ts';

const base = 'https://uspdigital.usp.br/jupiterweb/';
const agent = 'Site do Gremio Politecnico (turmas para o montador de grade; ideia do MatrUSP)';
const batchSize = 15;
const pauseMs = 1500;
const timeoutMs = 25_000;

declare const EdgeRuntime: { waitUntil(promise: Promise<unknown>): void };

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Erro que encerra a rodada: o JupiterWeb recusou ou está mal. Tentar a disciplina seguinte só
// aumentaria a carga.
class StopRound extends Error {}

// Sem trechos de página nem de dado no registro: o que vem entre aspas numa mensagem de erro sai.
const safeMessage = (error: unknown) => String(error).replace(/"[^"]*"/g, '"..."');

async function run() {
  const url = Deno.env.get('SUPABASE_DB_URL');
  if (!url) throw new Error('Falta SUPABASE_DB_URL');
  const sql = postgres(url, { max: 1, prepare: false });

  // Contadores desta rodada (cada chamada tem os seus).
  let requests = 0;
  let saved = 0;
  let failed = 0;
  let stopped = '';

  async function page(path: string): Promise<string> {
    if (requests++ > 0) await wait(pauseMs);
    let response: Response;
    try {
      response = await fetch(base + path, {
        headers: { 'User-Agent': agent },
        signal: AbortSignal.timeout(timeoutMs),
      });
    } catch (error) {
      // Tempo esgotado ou rede fora.
      throw new StopRound(`${path}: ${safeMessage(error)}`);
    }
    if (response.status === 403 || response.status === 429 || response.status >= 500) {
      throw new StopRound(`${path}: HTTP ${response.status}`);
    }
    if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`);
    // O JupiterWeb responde em ISO-8859-1.
    return new TextDecoder('iso-8859-1').decode(await response.arrayBuffer());
  }

  try {
    const codes = (await sql`select private.claim_class_section_batch(${batchSize}) as code`).map(
      (row) => row.code as string,
    );
    if (codes.length === 0) return;

    // Entre um semestre e outro, o JupiterWeb tira do ar as turmas do semestre que acabou antes
    // de publicar as do próximo, e responde "Não existe oferecimento" para todas as disciplinas.
    // Por isso uma disciplina sem oferecimento só perde as turmas se outra disciplina da mesma
    // rodada veio com turmas (o JupiterWeb está publicando). Senão, as turmas do último semestre
    // publicado ficam guardadas, e a disciplina conta como lida.
    const withoutSections: string[] = [];
    for (const code of codes) {
      try {
        const { sections } = parseSections(await page(`obterTurma?print=true&sgldis=${code}`));
        if (sections.length === 0) {
          withoutSections.push(code);
          continue;
        }
        await sql`select private.save_class_sections(${code}, ${sql.json(sections)})`;
        saved++;
      } catch (error) {
        failed++;
        // A disciplina fica para a noite seguinte. As que não chegaram a ser lidas continuam na
        // fila como estavam.
        await sql`select private.defer_class_section_subject(${code})`;
        if (error instanceof StopRound) {
          stopped = error.message;
          break;
        }
      }
    }
    for (const code of withoutSections) {
      if (saved > 0) await sql`select private.save_class_sections(${code}, '[]'::jsonb)`;
      else await sql`select private.mark_class_section_checked(${code})`;
    }
    const summary = [
      `${saved} disciplinas com turmas`,
      `${withoutSections.length} sem oferecimento${saved > 0 || withoutSections.length === 0 ? '' : ' (turmas antigas guardadas)'}`,
      `${failed} com erro`,
      `${codes.length - saved - withoutSections.length - failed} para depois`,
      `${requests} pedidos ao JupiterWeb`,
    ].join(', ');
    await sql`select private.finish_class_section_batch(${failed === 0}, ${stopped ? `${summary}. Parou: ${stopped}` : summary}, ${saved > 0})`;
  } catch (error) {
    await sql`select private.finish_class_section_batch(false, ${safeMessage(error)}, false)`.catch(
      () => {},
    );
  } finally {
    await sql.end();
  }
}

Deno.serve(() => {
  EdgeRuntime.waitUntil(run().catch((error) => console.error(safeMessage(error))));
  return new Response(JSON.stringify({ ok: true, motivo: 'rodada pedida' }), {
    status: 202,
    headers: { 'Content-Type': 'application/json' },
  });
});
