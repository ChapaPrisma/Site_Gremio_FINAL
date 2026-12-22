// Edge Function "bus-positions": onde estão agora os ônibus das linhas que entram na Cidade
// Universitária, pela API Olho Vivo da SPTrans. A tela de circulares chama esta função a cada
// ~20 segundos, só enquanto está aberta e visível. Ver docs/backend.md (Circulares).
//
// A chave da SPTrans fica no segredo SPTRANS_TOKEN do projeto (nunca no app nem no git). Sem a
// chave, ou com a SPTrans fora do ar, a função responde { ok: false, motivo } com status 200, e a
// tela avisa que a posição ao vivo não está funcionando sem esconder o resto.
//
// Não guarda nada em banco: cada resposta vem da SPTrans na hora ou do cache em memória abaixo,
// que vale por instância da função (cada instância tem o seu e começa vazia). Não recebe
// nem devolve dado de quem usa; a posição de um ônibus não é dado pessoal.
//
// Publicar de novo: pelo conector do Supabase ou `supabase functions deploy bus-positions
// --no-verify-jwt`. Sem verificação de JWT porque a chave publicável do app não é um JWT e os
// dados são públicos.

const BASE = 'https://api.olhovivo.sptrans.com.br/v2.1';
// As mesmas linhas de public.bus_lines. Linha nova entra nos dois lugares.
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
const TIMEOUT = 8_000;
// Muita gente com a tela aberta ao mesmo tempo não multiplica as chamadas à SPTrans: a resposta
// fica guardada por 15 s e, se a SPTrans falhou, por 60 s (para não refazer o login a cada pedido).
const CACHE_MS = 15_000;
const FAILURE_CACHE_MS = 60_000;
// A sessão do Olho Vivo é um cookie; renovamos antes de ele vencer.
const SESSION_MS = 20 * 60_000;

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
};

type Vehicle = {
  lat: number;
  lon: number;
  // Ônibus adaptado para cadeira de rodas.
  accessible: boolean;
  // Quando a SPTrans recebeu esta posição (ISO 8601).
  reportedAt: string;
  // 1: sentido de ida da linha; 2: volta (como no Olho Vivo).
  direction: number;
};

let cookie = '';
let cookieAt = 0;
// Código interno do Olho Vivo de cada linha e sentido; muda pouco, então fica na memória.
const codes = new Map<string, { cl: number; sl: number }[]>();
let cache: { at: number; ttl: number; body: string } | null = null;
// Consulta em andamento: pedidos que chegam enquanto ela não termina esperam a mesma resposta.
let pending: Promise<string> | null = null;

function respond(body: unknown) {
  return new Response(typeof body === 'string' ? body : JSON.stringify(body), {
    headers: { ...CORS, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
}

async function login(token: string) {
  const response = await fetch(`${BASE}/Login/Autenticar?token=${encodeURIComponent(token)}`, {
    method: 'POST',
    signal: AbortSignal.timeout(TIMEOUT),
  });
  const ok = await response.json().catch(() => false);
  if (ok !== true) throw new Error('chave-recusada');
  cookie = (response.headers.get('set-cookie') ?? '').split(';')[0];
  cookieAt = Date.now();
}

async function get(path: string, token: string) {
  const request = () =>
    fetch(BASE + path, { headers: { cookie }, signal: AbortSignal.timeout(TIMEOUT) });
  let response = await request();
  if (response.status === 401) {
    await login(token);
    response = await request();
  }
  if (!response.ok) throw new Error(`sptrans-${response.status}`);
  return response.json();
}

async function vehiclesOf(line: string, token: string): Promise<Vehicle[]> {
  const [sign, type] = line.split('-');
  if (!codes.has(line)) {
    const found: { cl: number; sl: number; lt: string; tl: number }[] = await get(
      `/Linha/Buscar?termosBusca=${encodeURIComponent(sign)}`,
      token,
    );
    const matches = (Array.isArray(found) ? found : [])
      .filter((l) => l.lt === sign && String(l.tl) === type)
      .map(({ cl, sl }) => ({ cl, sl }));
    // Lista vazia não fica guardada: pode ser falha passageira, e a próxima consulta tenta de novo.
    if (matches.length === 0) return [];
    codes.set(line, matches);
  }
  const vehicles: Vehicle[] = [];
  for (const { cl, sl } of codes.get(line) ?? []) {
    const positions = await get(`/Posicao/Linha?codigoLinha=${cl}`, token);
    for (const v of positions?.vs ?? []) {
      if (typeof v.py !== 'number' || typeof v.px !== 'number') continue;
      vehicles.push({
        lat: v.py,
        lon: v.px,
        accessible: Boolean(v.a),
        reportedAt: String(v.ta ?? ''),
        direction: sl,
      });
    }
  }
  return vehicles;
}

async function fetchPositions(token: string): Promise<string> {
  try {
    if (!cookie || Date.now() - cookieAt > SESSION_MS) await login(token);
    const entries = await Promise.all(
      LINES.map(async (line) => [line, await vehiclesOf(line, token)] as const),
    );
    const body = JSON.stringify({
      ok: true,
      fetchedAt: new Date().toISOString(),
      lines: Object.fromEntries(entries),
    });
    cache = { at: Date.now(), ttl: CACHE_MS, body };
    return body;
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    // Erro de rede ou tempo esgotado vira um motivo curto; nada da SPTrans é repassado cru.
    const body = JSON.stringify({
      ok: false,
      motivo: /^(chave-recusada|sptrans-\d+)$/.test(reason) ? reason : 'sptrans-indisponivel',
    });
    // Depois de uma falha, a próxima tentativa (60 s depois) começa com um login novo.
    cookie = '';
    cache = { at: Date.now(), ttl: FAILURE_CACHE_MS, body };
    return body;
  }
}

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return respond('ok');
  const token = Deno.env.get('SPTRANS_TOKEN');
  if (!token) return respond({ ok: false, motivo: 'sem-chave' });
  if (cache && Date.now() - cache.at < cache.ttl) return respond(cache.body);
  pending ??= fetchPositions(token).finally(() => {
    pending = null;
  });
  return respond(await pending);
});
