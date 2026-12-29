/**
 * Penulis Mitra — the article engine's partner writer in th's own Cloudflare account.
 *
 * Owner, 22 Dec 2026: „Engine yg bikin NFT di situs th ganti aja jadi bikin artikel“ and „worker nya aja yg lu kirim kaya
 * axto.io“ (the PELUKIS_MITRA pattern). The article engine of p2nshooter/ulyah.com calls this Worker to write and
 * illustrate articles with th's FREE Workers AI allocation. No key is shared between the repositories: every call carries
 * a GitHub Actions OIDC token, checked here against GitHub's public keys (issuer, audience, repository, expiry).
 *
 *   GET  /jatah                → { tanggal, terpakai, batas, sisa }   today's free allocation (UTC day)
 *   POST /ai/run/<model>       → the same shape as Cloudflare's REST API: { success, result, errors }
 *
 * Free only: the Worker stops at BATAS (9,000 of the 10,000 free neurons a day). It reads the account's REAL usage
 * (GraphQL aiInferenceAdaptiveGroups) when CF_ACCOUNT_ID / CF_EMAIL / CF_API_KEY are set as Worker secrets, and keeps its
 * own ledger of what it ran today in R2, so a lagging GraphQL never lets it go past the limit. Nothing paid is used.
 */
const ISSUER = 'https://token.actions.githubusercontent.com';
export const AUDIENCE = 'penulis-mitra';
export const CALLERS = ['p2nshooter/ulyah.com', 'p2nshooter/th', 'p2nshooter/axtodev'];
export const BATAS = 9000;
/** Models this Worker runs; neurons per 1M tokens [in, out] from Workers AI pricing, rounded up. Images are counted per call. */
export const MODELS = {
  '@cf/google/gemma-4-26b-a4b-it': [10_000, 30_000],
  '@cf/mistralai/mistral-small-3.1-24b-instruct': [35_100, 55_500],
  '@cf/meta/llama-3.3-70b-instruct-fp8-fast': [29_300, 225_300],
  '@cf/meta/llama-3.1-8b-instruct-fast': [4_500, 38_400],
  '@cf/black-forest-labs/flux-1-schnell': 'image',
  '@cf/black-forest-labs/flux-2-klein-4b': 'image2',
};
const NEURON_IMAGE = 230;
/** FLUX.2 klein 4B: 104.2 neurons per megapixel, fixed at four steps. Its input is multipart form data. */
const SISI = (x, bawaan) => Math.min(1536, Math.max(256, Math.round(Number(x || bawaan) / 16) * 16));
const neuronGambar = (model, input = {}) => (MODELS[model] === 'image2' ? Math.ceil((SISI(input.width, 1344) * SISI(input.height, 768)) / 1e6 * 104.2) + 2 : NEURON_IMAGE);
const gambar = (model) => MODELS[model] === 'image' || MODELS[model] === 'image2';
function formulir(input) {
  const f = new FormData();
  f.append('prompt', String(input.prompt ?? '').slice(0, 2000)); f.append('width', String(SISI(input.width, 1344))); f.append('height', String(SISI(input.height, 768)));
  const r = new Response(f);
  return { multipart: { body: r.body, contentType: r.headers.get('content-type') } };
}
// Observed on the ulyah.com account (22 Dec 2026): real neurons ran about 2.3× the token estimate. The ledger counts 2.5×.
const SAFETY = 2.5;

const json = (body, status = 200, extra = {}) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...extra } });
const today = (now = Date.now()) => new Date(now).toISOString().slice(0, 10);
const b64uBytes = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), (c) => c.charCodeAt(0));
const b64uJson = (s) => JSON.parse(new TextDecoder().decode(b64uBytes(s)));

let jwksCache = { at: 0, keys: [] };
/** Verifies a GitHub Actions OIDC token; returns its claims or throws. */
export async function verifyOidc(token, fetchImpl = fetch, now = Date.now()) {
  const [h, p, sig] = String(token ?? '').split('.');
  if (!h || !p || !sig) throw new Error('token');
  const head = b64uJson(h);
  const claims = b64uJson(p);
  if (head.alg !== 'RS256' || !head.kid) throw new Error('alg');
  if (claims.iss !== ISSUER) throw new Error('iss');
  const aud = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
  if (!aud.includes(AUDIENCE)) throw new Error('aud');
  if (!CALLERS.includes(claims.repository)) throw new Error('repository');
  if (!(claims.exp * 1000 > now) || !(claims.iat * 1000 <= now + 60_000)) throw new Error('exp');
  if (!jwksCache.keys.some((k) => k.kid === head.kid) || now - jwksCache.at > 3_600_000) {
    const conf = await (await fetchImpl(`${ISSUER}/.well-known/jwks`)).json();
    jwksCache = { at: now, keys: conf.keys ?? [] };
  }
  const jwk = jwksCache.keys.find((k) => k.kid === head.kid);
  if (!jwk) throw new Error('kid');
  const key = await crypto.subtle.importKey('jwk', { kty: jwk.kty, n: jwk.n, e: jwk.e, alg: 'RS256', ext: true }, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  if (!(await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64uBytes(sig), new TextEncoder().encode(`${h}.${p}`)))) throw new Error('sig');
  return claims;
}

/** Estimated neurons of one call, before (max) or after (actual usage) it ran. */
export function estimate(model, { masuk = 0, keluar = 0, ...input } = {}) {
  const t = MODELS[model];
  if (gambar(model)) return neuronGambar(model, input);
  return ((masuk * t[0] + keluar * t[1]) / 1e6) * SAFETY;
}

async function realUsage(env, d) {
  if (!env.CF_ACCOUNT_ID || !env.CF_EMAIL || !env.CF_API_KEY) return null;
  const q = 'query($acc:String!,$d:Date!){viewer{accounts(filter:{accountTag:$acc}){aiInferenceAdaptiveGroups(limit:1000,filter:{date:$d}){sum{totalNeurons}}}}}';
  const r = await fetch('https://api.cloudflare.com/client/v4/graphql', { method: 'POST', headers: { 'X-Auth-Email': env.CF_EMAIL, 'X-Auth-Key': env.CF_API_KEY, 'content-type': 'application/json' }, body: JSON.stringify({ query: q, variables: { acc: env.CF_ACCOUNT_ID, d } }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.errors?.length || !j.data) throw new Error('usage unreadable');
  return (j.data.viewer?.accounts?.[0]?.aiInferenceAdaptiveGroups ?? []).reduce((n, x) => n + Number(x.sum?.totalNeurons ?? 0), 0);
}
const ledgerKey = (d) => `penulis-mitra/jatah/${d}.json`;
// The ledger lives in R2 (STORE) where the account has it, or in Workers KV (LEDGER) on an account without R2: a daily
// counter that expires after three days, which is what KV is for (never durable data).
async function readLedger(env, d) {
  if (!env.STORE && env.LEDGER) return Number((await env.LEDGER.get(ledgerKey(d), 'json'))?.terpakai || 0);
  const o = await env.STORE.get(ledgerKey(d));
  return o ? Number((await o.json()).terpakai || 0) : 0;
}
async function addLedger(env, d, n) {
  const now = (await readLedger(env, d)) + n;
  const value = JSON.stringify({ terpakai: Math.round(now), diperbarui: new Date().toISOString() });
  if (!env.STORE && env.LEDGER) return env.LEDGER.put(ledgerKey(d), value, { expirationTtl: 3 * 86400 });
  await env.STORE.put(ledgerKey(d), value, { httpMetadata: { contentType: 'application/json' } });
}
/** Today's usage: the larger of the real reading and this Worker's own ledger. Unreadable real usage → ledger only. */
export async function allocation(env, now = Date.now()) {
  const d = today(now);
  const [real, own] = await Promise.all([realUsage(env, d).catch(() => null), readLedger(env, d)]);
  const terpakai = Math.round(Math.max(real ?? 0, own));
  return { tanggal: d, terpakai, batas: BATAS, sisa: Math.max(0, BATAS - terpakai), nyata: real != null };
}

async function run(env, model, input) {
  const before = await allocation(env);
  const limit = gambar(model) ? neuronGambar(model, input) : estimate(model, { masuk: Math.ceil(JSON.stringify(input.messages ?? '').length / 3.2), keluar: Number(input.max_tokens || 1024) });
  if (before.terpakai + limit > BATAS) return json({ success: false, errors: [{ code: 4006, message: 'partner: daily free allocation reached (stops at 9,000 neurons)' }], jatah: before }, 429);
  const body = MODELS[model] === 'image2' ? formulir(input) : MODELS[model] === 'image'
    ? { prompt: String(input.prompt ?? '').slice(0, 2000), steps: Math.min(8, Math.max(1, Number(input.steps || 4))) }
    : { messages: input.messages, max_tokens: Math.min(4096, Number(input.max_tokens || 1024)), temperature: Number(input.temperature ?? 0.6), ...(input.chat_template_kwargs ? { chat_template_kwargs: input.chat_template_kwargs } : {}) };
  let result;
  try {
    result = await env.AI.run(model, body);
  } catch (e) {
    const m = String(e?.message ?? e);
    const code = /4006|daily free allocation|neurons/i.test(m) ? 4006 : 5000;
    if (code === 4006) await addLedger(env, today(), BATAS);
    return json({ success: false, errors: [{ code, message: m.slice(0, 200) }] }, code === 4006 ? 429 : 502);
  }
  const u = result?.usage ?? {};
  const spent = gambar(model) ? limit : estimate(model, { masuk: Number(u.prompt_tokens ?? 0) || Math.ceil(JSON.stringify(body.messages).length / 3.2), keluar: Number(u.completion_tokens ?? 0) || Math.ceil(String(result?.response ?? '').length / 3.2) });
  await addLedger(env, today(), spent);
  return json({ success: true, result, errors: [] });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/' || url.pathname === '/favicon.ico') return new Response('Penulis Mitra\n', { headers: { 'content-type': 'text/plain' } });
    const token = (request.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
    try {
      await verifyOidc(token);
    } catch (e) {
      return json({ success: false, errors: [{ code: 401, message: `unauthorised (${e.message})` }] }, 401);
    }
    if (url.pathname === '/jatah' && request.method === 'GET') return json(await allocation(env));
    const m = /^\/ai\/run\/(@cf\/[a-z0-9._/-]+)$/i.exec(url.pathname);
    if (m && request.method === 'POST') {
      if (!MODELS[m[1]]) return json({ success: false, errors: [{ code: 400, message: 'model not offered' }] }, 400);
      const input = await request.json().catch(() => null);
      if (!input || typeof input !== 'object') return json({ success: false, errors: [{ code: 400, message: 'body' }] }, 400);
      return run(env, m[1], input);
    }
    return json({ success: false, errors: [{ code: 404, message: 'not found' }] }, 404);
  },
};
